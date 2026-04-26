import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id && !session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { orderId, status } = await request.json()

        if (!orderId || !status) {
            return NextResponse.json({ error: "Order ID and status required" }, { status: 400 })
        }

        // Resolve acting user first (id preferred, then email).
        const actingUser =
            session.user.id
                ? await prisma.user.findUnique({
                    where: { id: session.user.id },
                    select: { id: true, email: true, role: true }
                })
                : session.user.email
                    ? await prisma.user.findUnique({
                        where: { email: session.user.email },
                        select: { id: true, email: true, role: true }
                    })
                    : null

        if (!actingUser) {
            return NextResponse.json({ error: "Not a restaurant admin" }, { status: 403 })
        }

        const isPlatformAdmin = actingUser.role === "ADMIN"
        let restaurantAdmin = isPlatformAdmin
            ? null
            : await prisma.restaurantAdmin.findFirst({
                where: { userId: actingUser.id, isActive: true }
            })

        // Recovery path: if role is RESTAURANT_ADMIN but mapping is missing,
        // try to attach the user to a restaurant record using matching email.
        if (!isPlatformAdmin && !restaurantAdmin && actingUser.role === "RESTAURANT_ADMIN" && actingUser.email) {
            const mappedRestaurant = await prisma.restaurant.findFirst({
                where: { email: actingUser.email },
                select: { id: true }
            })

            if (mappedRestaurant) {
                restaurantAdmin = await prisma.restaurantAdmin.upsert({
                    where: {
                        userId_restaurantId: {
                            userId: actingUser.id,
                            restaurantId: mappedRestaurant.id
                        }
                    },
                    update: { isActive: true },
                    create: {
                        userId: actingUser.id,
                        restaurantId: mappedRestaurant.id,
                        role: "OWNER",
                        isActive: true
                    }
                })
            }
        }

        if (!isPlatformAdmin && !restaurantAdmin) {
            return NextResponse.json({ error: "Not a restaurant admin" }, { status: 403 })
        }

        // Get order and verify it belongs to this restaurant
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { restaurant: true }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        if (!isPlatformAdmin && order.restaurantId !== restaurantAdmin?.restaurantId) {
            return NextResponse.json({ error: "Order does not belong to your restaurant" }, { status: 403 })
        }

        // Valid status transitions
        const validTransitions: Record<string, string[]> = {
            "PENDING": ["CONFIRMED", "CANCELLED"],
            "CONFIRMED": ["PREPARING", "CANCELLED"],
            "ACCEPTED": ["PREPARING", "CANCELLED"],
            "PREPARING": ["READY", "CANCELLED"],
            "READY": ["PICKED_UP"],
            "PICKED_UP": ["DELIVERED"],
            "DELIVERED": [],
            "CANCELLED": []
        }

        if (!validTransitions[order.status]?.includes(status)) {
            return NextResponse.json({ 
                error: `Cannot change status from ${order.status} to ${status}` 
            }, { status: 400 })
        }

        // Update order status
        const updatedOrder = await prisma.order.update({
            where: { id: orderId },
            data: { 
                status,
                ...(status === "CANCELLED" ? { cancellationReason: "Rejected by restaurant" } : {})
            }
        })

        // Create notification for customer
        await prisma.notification.create({
            data: {
                userId: order.userId,
                orderId: order.id,
                type: `ORDER_${status}`,
                title: getNotificationTitle(status),
                message: getNotificationMessage(status, order.restaurant.name)
            }
        })

        console.log(
            `[ORDER UPDATE] Order ${orderId} status changed to ${status} by ${isPlatformAdmin ? "platform admin" : `restaurant ${restaurantAdmin?.restaurantId}`}`
        )

        return NextResponse.json({
            success: true,
            order: updatedOrder
        })

    } catch (error: unknown) {
        console.error("Order update error:", error)
        const message = error instanceof Error ? error.message : "Failed to update order"
        return NextResponse.json(
            { error: message },
            { status: 500 }
        )
    }
}

function getNotificationTitle(status: string): string {
    const titles: Record<string, string> = {
        "CONFIRMED": "Order Confirmed! 🎉",
        "PREPARING": "Food is being prepared 👨‍🍳",
        "READY": "Order Ready for Pickup 📦",
        "PICKED_UP": "Order on the way! 🛵",
        "DELIVERED": "Order Delivered! 🎊",
        "CANCELLED": "Order Cancelled ❌"
    }
    return titles[status] || "Order Update"
}

function getNotificationMessage(status: string, restaurantName: string): string {
    const messages: Record<string, string> = {
        "CONFIRMED": `${restaurantName} has confirmed your order and will start preparing it soon.`,
        "PREPARING": `${restaurantName} is now preparing your delicious food.`,
        "READY": `Your order from ${restaurantName} is ready and waiting for pickup.`,
        "PICKED_UP": `Your order is on its way! The delivery partner has picked it up.`,
        "DELIVERED": `Your order from ${restaurantName} has been delivered. Enjoy your meal!`,
        "CANCELLED": `Your order from ${restaurantName} has been cancelled. We apologize for the inconvenience.`
    }
    return messages[status] || "Your order status has been updated."
}
