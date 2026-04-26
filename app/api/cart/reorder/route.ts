import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { orderId, restaurantId } = await request.json()

        if (!orderId) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 })
        }

        // Get the original order with items
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: { menuItem: true }
                },
                restaurant: true
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        if (order.userId !== session.user.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
        }

        // Check if restaurant is still active
        if (!order.restaurant.isOpen) {
            return NextResponse.json({ 
                error: "Restaurant is currently closed" 
            }, { status: 400 })
        }

        // Get or create cart for user
        let cart = await prisma.cart.findUnique({
            where: { userId: session.user.id },
            include: { items: true }
        })

        // If cart exists with different restaurant, we need to handle it
        if (cart && cart.restaurantId !== order.restaurantId) {
            // Clear existing cart items
            await prisma.cartItem.deleteMany({
                where: { cartId: cart.id }
            })
            
            // Update cart restaurant
            cart = await prisma.cart.update({
                where: { id: cart.id },
                data: { restaurantId: order.restaurantId },
                include: { items: true }
            })
        }

        if (!cart) {
            cart = await prisma.cart.create({
                data: {
                    userId: session.user.id,
                    restaurantId: order.restaurantId
                },
                include: { items: true }
            })
        }

        // Add items from the order to the cart
        const itemsToAdd = []
        const unavailableItems = []

        for (const orderItem of order.items) {
            // Check if menu item is still available
            const menuItem = await prisma.menuItem.findUnique({
                where: { id: orderItem.menuItemId }
            })

            if (!menuItem || !menuItem.available) {
                unavailableItems.push(orderItem.name)
                continue
            }

            // Check if item already in cart
            const existingCartItem = cart.items.find(
                ci => ci.menuItemId === orderItem.menuItemId
            )

            if (existingCartItem) {
                // Update quantity
                await prisma.cartItem.update({
                    where: { id: existingCartItem.id },
                    data: { 
                        quantity: existingCartItem.quantity + orderItem.quantity 
                    }
                })
            } else {
                // Create new cart item
                itemsToAdd.push({
                    cartId: cart.id,
                    menuItemId: orderItem.menuItemId,
                    quantity: orderItem.quantity,
                    price: menuItem.price, // Use current price
                    name: menuItem.name
                })
            }
        }

        // Bulk create new items
        if (itemsToAdd.length > 0) {
            await prisma.cartItem.createMany({
                data: itemsToAdd
            })
        }

        // Get updated cart
        const updatedCart = await prisma.cart.findUnique({
            where: { id: cart.id },
            include: {
                items: {
                    include: { menuItem: true }
                },
                restaurant: true
            }
        })

        return NextResponse.json({
            success: true,
            cart: updatedCart,
            unavailableItems,
            message: unavailableItems.length > 0
                ? `Added items to cart. ${unavailableItems.length} item(s) unavailable: ${unavailableItems.join(", ")}`
                : "All items added to cart"
        })

    } catch (error: any) {
        console.error("Reorder API Error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to reorder" },
            { status: 500 }
        )
    }
}
