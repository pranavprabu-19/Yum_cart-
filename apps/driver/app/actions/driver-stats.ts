"use server"

import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function getDriverStats() {
    const session = await auth()
    if (!session?.user?.email) return { today: { earnings: 0, deliveries: 0 } }

    const driver = await prisma.deliveryPartner.findUnique({
        where: { email: session.user.email }
    })

    if (!driver) return { today: { earnings: 0, deliveries: 0 } }

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    const todayOrders = await prisma.order.findMany({
        where: {
            deliveryPartnerId: driver.id,
            status: "DELIVERED",
            deliveredAt: { gte: startOfDay }
        }
    })

    const earnings = todayOrders.reduce((sum, order) => sum + (order.deliveryFee || 0), 0)

    return {
        today: {
            earnings,
            deliveries: todayOrders.length
        }
    }
}

export async function getDriverReviews(driverId: string) {
    try {
        const feedbacks = await prisma.orderFeedback.findMany({
            where: {
                order: { deliveryPartnerId: driverId },
                deliveryRating: { not: null }
            },
            orderBy: { createdAt: "desc" },
            include: {
                order: {
                    select: {
                        user: { select: { name: true } }
                    }
                }
            }
        })

        return feedbacks.map((feedback) => ({
            id: feedback.id,
            rating: feedback.deliveryRating ?? 0,
            comment: feedback.comment,
            createdAt: feedback.createdAt,
            user: {
                name: feedback.order.user.name
            }
        }))
    } catch (error) {
        console.error("Error fetching driver reviews:", error)
        return []
    }
}
