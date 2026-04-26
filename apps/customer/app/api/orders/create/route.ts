import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { NextResponse } from "next/server"

// Inline calculation functions to avoid import issues
const GST_RATE = 0.18
const CGST_RATE = 0.09
const SGST_RATE = 0.09

function calculateLoyaltyPointsValue(loyaltyPoints: number, subtotal: number, maxDiscountPercentage: number = 0.2): number {
    const pointsValue = loyaltyPoints * 0.1
    const maxDiscount = subtotal * maxDiscountPercentage
    return Math.min(pointsValue, maxDiscount)
}

function calculateWalletDeduction(walletBalance: number, totalAmount: number, loyaltyPointsValue: number = 0): number {
    const maxDeduction = Math.max(0, totalAmount - loyaltyPointsValue)
    return Math.min(walletBalance, maxDeduction)
}

function calculateCheckoutPrices(params: {
    subtotal: number
    isPremium: boolean
    packagingFee?: number
    loyaltyPointsValue?: number
    walletDeduction?: number
}) {
    const { subtotal, isPremium = false, packagingFee = 10, loyaltyPointsValue = 0, walletDeduction = 0 } = params
    const deliveryFee = isPremium ? 0 : 40
    const tax = subtotal * GST_RATE
    const cgst = subtotal * CGST_RATE
    const sgst = subtotal * SGST_RATE
    const totalBeforeDiscounts = subtotal + tax + deliveryFee + packagingFee
    const total = Math.max(0, totalBeforeDiscounts - walletDeduction - loyaltyPointsValue)
    
    return { tax, cgst, sgst, deliveryFee, packagingFee, total }
}

export async function POST(req: Request) {
    try {
        const session = await auth()
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const {
            addressId,
            paymentMethod,
            useWallet,
            useLoyaltyPoints,
            deliveryInstructions,
            isPriority
        } = await req.json()

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                cart: {
                    include: {
                        items: {
                            include: {
                                menuItem: {
                                    include: {
                                        restaurant: true
                                    }
                                }
                            }
                        }
                    }
                },
                savedAddresses: true,
                premiumSubscription: true
            }
        })

        if (!user || !user.cart || user.cart.items.length === 0) {
            return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
        }

        // Get selected address
        const selectedAddress = addressId 
            ? user.savedAddresses.find(addr => addr.id === addressId)
            : user.savedAddresses[0]

        if (!selectedAddress) {
            return NextResponse.json({ error: "Please select a delivery address" }, { status: 400 })
        }

        // Check premium status
        const isPremium = user.premiumSubscription?.status === "ACTIVE" &&
            new Date() < user.premiumSubscription.endDate

        // Calculate Totals using the utility function
        const cartItems = user.cart.items
        const subtotal = cartItems.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0)
        
        const loyaltyPointsValue = useLoyaltyPoints 
            ? calculateLoyaltyPointsValue(user.loyaltyPoints, subtotal)
            : 0

        const packagingFee = 10
        const tempDeliveryFee = (isPremium || isPriority) ? 0 : 40
        const tempTax = subtotal * 0.18
        const tempTotalBeforeDiscounts = subtotal + tempTax + tempDeliveryFee + packagingFee
        
        const walletDeduction = useWallet 
            ? calculateWalletDeduction(user.walletBalance, tempTotalBeforeDiscounts, loyaltyPointsValue)
            : 0

        const prices = calculateCheckoutPrices({
            subtotal,
            isPremium: isPremium || isPriority,
            packagingFee,
            loyaltyPointsValue,
            walletDeduction
        })

        const { tax, cgst, sgst, deliveryFee, total } = prices

        // Validate wallet balance if using wallet payment
        if (paymentMethod === "WALLET" && user.walletBalance < total) {
            return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 })
        }

        // Use a transaction to ensure data integrity
        const order = await prisma.$transaction(async (tx) => {
            // 1. Create the Order with correct schema fields
            const newOrder = await tx.order.create({
                data: {
                    userId: user.id,
                    restaurantId: cartItems[0].menuItem.restaurantId,
                    status: "PENDING",
                    total: total,
                    subtotal: subtotal,
                    tax: tax,
                    cgst: cgst,
                    sgst: sgst,
                    deliveryFee: deliveryFee,
                    packagingFee: packagingFee,
                    discount: loyaltyPointsValue,
                    paymentMethod: paymentMethod || "COD",
                    deliveryAddress: selectedAddress.address,
                    deliveryLat: selectedAddress.latitude || null,
                    deliveryLng: selectedAddress.longitude || null,
                    orderNotes: deliveryInstructions || null,
                    isPriority: isPriority || false,
                    items: {
                        create: cartItems.map(item => ({
                            menuItemId: item.menuItem.id,
                            quantity: item.quantity,
                            price: item.menuItem.price
                        }))
                    }
                }
            })

            // 2. Clear Cart
            await tx.cartItem.deleteMany({
                where: { cartId: user.cart!.id }
            })

            // 3. Update User Wallet/Points if used
            if (walletDeduction > 0 || loyaltyPointsValue > 0) {
                await tx.user.update({
                    where: { id: user.id },
                    data: {
                        walletBalance: { decrement: walletDeduction },
                        loyaltyPoints: useLoyaltyPoints 
                            ? { decrement: Math.ceil(loyaltyPointsValue * 10) } // 1 point = 0.1 rupee
                            : undefined
                    }
                })
            }

            // 4. Award new loyalty points (1 point per 100 currency units)
            await tx.user.update({
                where: { id: user.id },
                data: {
                    loyaltyPoints: { increment: Math.floor(total / 100) }
                }
            })

            return newOrder
        })

        return NextResponse.json({ success: true, orderId: order.id })

    } catch (error: any) {
        console.error("Order creation error:", error)
        return NextResponse.json({ 
            error: error.message || "Internal Server Error",
            details: process.env.NODE_ENV === "development" ? error.stack : undefined
        }, { status: 500 })
    }
}
