"use server"

import prisma from "@/lib/prisma"
import { getDriverSession } from "./driver"
import { revalidatePath } from "next/cache"
import { calculateDistance } from "@/lib/distance"
import { calculateOrderEarnings } from "./driver-stats"

export async function getAvailableOrders() {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    // If driver has an active order, return only that one
    const activeOrder = await prisma.order.findFirst({
        where: {
            deliveryPartnerId: driver.id,
            status: { in: ["ACCEPTED", "OUT_FOR_DELIVERY"] }
        },
        include: { restaurant: true, user: true }
    })

    if (activeOrder) {
        // Calculate distance for active order if driver location is available
        if (driver.currentLat && driver.currentLng) {
            const isPickup = activeOrder.status === "ACCEPTED"
            const targetLat = isPickup ? activeOrder.restaurant.latitude : (activeOrder.deliveryLat || 0)
            const targetLng = isPickup ? activeOrder.restaurant.longitude : (activeOrder.deliveryLng || 0)

            if (targetLat && targetLng) {
                (activeOrder as any).distance = calculateDistance(
                    driver.currentLat,
                    driver.currentLng,
                    targetLat,
                    targetLng
                )
            }
        }
        return [activeOrder]
    }

    // Otherwise, return pending orders with distance calculations
    const orders = await prisma.order.findMany({
        where: {
            status: "PREPARING",
            deliveryPartnerId: null
        },
        include: { restaurant: true, user: true },
        orderBy: { createdAt: "asc" }
    })

    // Calculate distances and earnings for each order
    if (driver.currentLat && driver.currentLng) {
        const ordersWithMetrics = await Promise.all(orders.map(async (order) => {
            // Calculate distance from driver to restaurant
            const toRestaurant = calculateDistance(
                driver.currentLat!,
                driver.currentLng!,
                order.restaurant.latitude,
                order.restaurant.longitude
            )

            // Calculate distance from restaurant to customer
            let toCustomer = 0
            if (order.deliveryLat && order.deliveryLng) {
                toCustomer = calculateDistance(
                    order.restaurant.latitude,
                    order.restaurant.longitude,
                    order.deliveryLat,
                    order.deliveryLng
                )
            }

            const totalDistance = toRestaurant + toCustomer

            // Calculate estimated earnings
            const estimatedEarnings = await calculateOrderEarnings({
                ...order,
                deliveryDistance: totalDistance
            })

            return {
                ...order,
                distance: totalDistance,
                estimatedEarnings,
                toRestaurant,
                toCustomer
            }
        }))

        // Sort by estimated earnings/distance ratio (better value)
        return ordersWithMetrics.sort((a, b) => {
            const ratioA = (a as any).estimatedEarnings / ((a as any).distance || 1)
            const ratioB = (b as any).estimatedEarnings / ((b as any).distance || 1)
            return ratioB - ratioA
        })
    }

    return orders
}

export async function acceptOrder(orderId: string) {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { restaurant: true }
    })

    if (!order) throw new Error("Order not found")

    // Generate secure codes
    const pickupCode = Math.floor(1000 + Math.random() * 9000).toString()
    const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString()

    // Calculate distance and earnings
    let deliveryDistance = 0
    if (driver.currentLat && driver.currentLng && order.deliveryLat && order.deliveryLng) {
        const toRestaurant = calculateDistance(
            driver.currentLat,
            driver.currentLng,
            order.restaurant.latitude,
            order.restaurant.longitude
        )
        const toCustomer = calculateDistance(
            order.restaurant.latitude,
            order.restaurant.longitude,
            order.deliveryLat,
            order.deliveryLng
        )
        deliveryDistance = toRestaurant + toCustomer
    }

    const driverEarnings = await calculateOrderEarnings({
        ...order,
        deliveryDistance
    })

    await prisma.order.update({
        where: { id: orderId },
        data: {
            deliveryPartnerId: driver.id,
            status: "ACCEPTED",
            pickupCode,
            deliveryPin,
            deliveryDistance,
            driverEarnings,
            pickupTime: new Date()
        }
    })

    // Update driver status to BUSY
    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: { status: "BUSY" }
    })

    revalidatePath("/driver")
}

export async function verifyPickup(orderId: string, code: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) throw new Error("Order not found")

    console.log(`[VerifyPickup] Order: ${orderId}, Submitted: '${code}', Actual: '${order.pickupCode}'`)

    if (order.pickupCode?.trim() !== code?.trim()) {
        return { error: "Invalid Pickup Code" }
    }

    const pickupTime = order.pickupTime || new Date()
    const timeSinceAccepted = (new Date().getTime() - new Date(order.updatedAt).getTime()) / 1000 / 60 // minutes

    await prisma.order.update({
        where: { id: orderId },
        data: {
            status: "OUT_FOR_DELIVERY",
            pickupTime: pickupTime
        }
    })

    revalidatePath("/driver")
    return { success: true }
}

export async function verifyDelivery(orderId: string, pin: string) {
    const order = await prisma.order.findUnique({ 
        where: { id: orderId },
        include: { user: true, restaurant: true }
    })
    if (!order) throw new Error("Order not found")

    if (order.deliveryPin !== pin) {
        return { error: "Invalid Delivery PIN" }
    }

    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    const deliveredAt = new Date()
    let deliveryTime = null

    // Calculate delivery time if pickup time exists
    if (order.pickupTime) {
        deliveryTime = Math.round((deliveredAt.getTime() - new Date(order.pickupTime).getTime()) / 1000 / 60) // minutes
    }

    // Update order
    await prisma.order.update({
        where: { id: orderId },
        data: {
            status: "DELIVERED",
            deliveredAt,
            deliveryTime
        }
    })

    // Update driver earnings and stats
    const earnings = order.driverEarnings || order.deliveryFee * 0.8
    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: {
            totalEarnings: { increment: earnings },
            totalDeliveries: { increment: 1 },
            status: "AVAILABLE" // Make driver available for next order
        }
    })

    // Send WhatsApp notification to customer
    if (order.user.phone) {
        try {
            const { sendDeliveryWhatsAppNotification } = await import("@/lib/whatsapp")
            await sendDeliveryWhatsAppNotification(
                order.user.phone,
                order.user.name,
                orderId,
                order.restaurant.name,
                order.total,
                deliveryTime || undefined
            )
        } catch (error) {
            console.error("Error sending WhatsApp notification:", error)
            // Don't fail the delivery if WhatsApp fails
        }
    }

    // Also send email notification (existing functionality)
    if (order.user.email) {
        try {
            const { sendDeliveryNotification } = await import("@/lib/email")
            await sendDeliveryNotification(order.user.email, orderId)
        } catch (error) {
            console.error("Error sending email notification:", error)
        }
    }

    revalidatePath("/driver")
    return { success: true, earnings }
}
