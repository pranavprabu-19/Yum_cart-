"use server"

import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { revalidatePath } from "next/cache"

export async function getAvailableOrders() {
    try {
        return await prisma.order.findMany({
            where: {
                status: { in: ["CONFIRMED", "PREPARING", "READY"] },
                deliveryPartnerId: null
            },
            include: {
                restaurant: true,
                user: { select: { name: true, phone: true } },
                items: { include: { menuItem: true } }
            },
            orderBy: { createdAt: "desc" }
        })
    } catch (error) {
        console.error("Error fetching available orders:", error)
        return []
    }
}

export async function getActiveOrder(driverId: string) {
    try {
        return await prisma.order.findFirst({
            where: {
                deliveryPartnerId: driverId,
                status: { in: ["ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY", "PREPARING", "READY"] }
            },
            orderBy: {
                updatedAt: "desc"
            },
            include: {
                restaurant: true,
                user: { select: { name: true, phone: true } },
                items: { include: { menuItem: true } }
            }
        })
    } catch (error) {
        console.error("Error fetching active order:", error)
        return null
    }
}

export async function acceptOrder(orderId: string) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    const driver = await prisma.deliveryPartner.findUnique({
        where: { email: session.user.email }
    })

    if (!driver) return { error: "Driver not found" }

    try {
        await prisma.order.update({
            where: { id: orderId },
            data: {
                deliveryPartnerId: driver.id,
                status: "ACCEPTED"
            }
        })

        await prisma.deliveryPartner.update({
            where: { id: driver.id },
            data: { status: "BUSY" }
        })

        revalidatePath("/")
        return { success: true }
    } catch (error) {
        console.error("Failed to accept order:", error)
        return { error: "Failed to accept order" }
    }
}

export async function verifyPickup(orderId: string, code: string) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId }
        })

        if (order?.pickupCode !== code) {
            return { error: "Invalid pickup code" }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                status: "PICKED_UP",
                pickupTime: new Date()
            }
        })

        revalidatePath("/")
        return { success: true }
    } catch {
        return { error: "Verification failed" }
    }
}

export async function verifyDelivery(orderId: string, pin: string) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    try {
        const order = await prisma.order.findUnique({
            where: { id: orderId }
        })

        if (order?.deliveryPin !== pin) {
            return { error: "Invalid delivery PIN" }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                status: "DELIVERED",
                deliveredAt: new Date()
            }
        })

        const driver = await prisma.deliveryPartner.findUnique({
            where: { email: session.user.email }
        })

        if (driver) {
            await prisma.deliveryPartner.update({
                where: { id: driver.id },
                data: { status: "AVAILABLE" }
            })
        }

        revalidatePath("/")
        revalidatePath("/")
        return { success: true, earnings: order?.deliveryFee || 0 }
    } catch {
        return { error: "Verification failed" }
    }
}
