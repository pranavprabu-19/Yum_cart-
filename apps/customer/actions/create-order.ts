"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

export async function createOrder(data: {
    restaurantId: string
    total: number
    items: { menuItemId: string; quantity: number; price: number }[]
    address: string
    paymentMethod?: string
}) {
    const session = await auth()

    // For demo, if not logged in, we could allow guest checkout or error.
    // We'll require login or create a guest user implicitly?
    // Let's require login for simple flow, or just use a mock user ID if we want to allow skipping login.
    // But task says "User Login & Address Management".
    // So we should enforce login.

    if (!session?.user?.email) {
        return { error: "You must be logged in to place an order" }
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) return { error: "User not found" }

    if (data.paymentMethod === "WALLET") {
        if ((user.walletBalance || 0) < data.total) {
            return { error: "Insufficient wallet balance" }
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { walletBalance: { decrement: data.total } }
        })
    }

    const order = await prisma.order.create({
        data: {
            userId: user.id,
            restaurantId: data.restaurantId,
            total: data.total,
            status: "PREPARING",
            deliveryAddress: data.address,
            deliveryLat: (user as any).latitude, // Use user's saved lat for now, or could pass from client
            deliveryLng: (user as any).longitude,
            items: {
                create: data.items.map(item => ({
                    menuItemId: item.menuItemId,
                    quantity: item.quantity,
                    price: item.price
                }))
            }
        }
    })

    return { success: true, orderId: order.id }
}
