import { auth } from "@/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { CheckoutClient } from "@/components/checkout/checkout-client"

export default async function CheckoutPage() {
    const session = await auth()

    if (!session?.user?.email) {
        redirect("/login?redirect=/checkout")
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            premiumSubscription: true,
            savedAddresses: true,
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
            }
        }
    })

    if (!user) {
        redirect("/login")
    }

    // If no cart or empty cart, show empty state instead of redirecting
    const cartItems = user.cart?.items || []

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-8 text-center">
                    <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Your Cart is Empty</h1>
                    <p className="text-gray-400 mb-6">Add some delicious items to your cart to proceed with checkout</p>
                    <a
                        href="/"
                        className="inline-block bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold px-6 py-3 rounded-xl hover:from-orange-600 hover:to-red-700 transition-all"
                    >
                        Browse Restaurants
                    </a>
                </div>
            </div>
        )
    }

    const isPremium = user.premiumSubscription?.status === "ACTIVE" &&
        new Date() < user.premiumSubscription.endDate

    return (
        <CheckoutClient
            user={{
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone || undefined,
                address: user.address || undefined,
                latitude: user.latitude || undefined,
                longitude: user.longitude || undefined,
                walletBalance: user.walletBalance,
                loyaltyPoints: user.loyaltyPoints
            }}
            cartItems={cartItems.map(item => ({
                id: item.id,
                quantity: item.quantity,
                menuItem: {
                    id: item.menuItem.id,
                    name: item.menuItem.name,
                    price: item.menuItem.price,
                    image: item.menuItem.image || undefined,
                    isVeg: item.menuItem.isVeg,
                    restaurant: {
                        id: item.menuItem.restaurant.id,
                        name: item.menuItem.restaurant.name,
                        address: item.menuItem.restaurant.address
                    }
                }
            }))}
            savedAddresses={user.savedAddresses.map(addr => ({
                id: addr.id,
                label: addr.label,
                address: addr.address,
                latitude: addr.latitude || undefined,
                longitude: addr.longitude || undefined
            }))}
            isPremium={isPremium}
        />
    )
}
