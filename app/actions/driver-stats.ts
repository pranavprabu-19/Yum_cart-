"use server"

import prisma from "@/lib/prisma"
import { getDriverSession } from "./driver"
import { calculateDistance } from "@/lib/distance"

export async function getDriverStats() {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thisWeekStart = new Date(today)
    thisWeekStart.setDate(today.getDate() - today.getDay())

    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)

    // Get all delivered orders
    const allDeliveredOrders = await prisma.order.findMany({
        where: {
            deliveryPartnerId: driver.id,
            status: "DELIVERED"
        },
        orderBy: { updatedAt: "desc" }
    })

    // Today's stats
    const todayOrders = allDeliveredOrders.filter(o =>
        new Date(o.updatedAt) >= today
    )

    // This week's stats
    const weekOrders = allDeliveredOrders.filter(o =>
        new Date(o.updatedAt) >= thisWeekStart
    )

    // This month's stats
    const monthOrders = allDeliveredOrders.filter(o =>
        new Date(o.updatedAt) >= thisMonthStart
    )

    // Calculate earnings
    const todayEarnings = todayOrders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0)
    const weekEarnings = weekOrders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0)
    const monthEarnings = monthOrders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0)

    // Calculate total from all history
    const totalEarnings = allDeliveredOrders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0)

    // Calculate metrics
    // Distance and time are not currently tracked in Order, using defaults/mocks
    const todayDistance = todayOrders.length * 5 // Mock: 5km per order avg
    const weekDistance = weekOrders.length * 5
    const avgDeliveryTime = 30 // Mock: 30 mins

    // Calculate productivity metrics
    const deliveryStreak = 0 // Feature not implemented yet
    const dailyGoal = 1000 // Default goal
    const weeklyGoal = 5000 // Default goal
    const onTimeRate = 100 // Default perfect rate until deliveryTime is tracked

    // Calculate average earnings per delivery
    const avgEarningsPerDelivery = todayOrders.length > 0
        ? todayEarnings / todayOrders.length
        : 0

    // Best day calculation (Placeholder)
    const bestDayEarnings = 0
    const bestDayDate = null

    return {
        totalEarnings,
        totalDeliveries: allDeliveredOrders.length,
        rating: 5.0, // Default
        ratingCount: 0,
        deliveryStreak,
        dailyGoal,
        weeklyGoal,
        onTimeRate,
        bestDayEarnings,
        bestDayDate,
        avgEarningsPerDelivery,
        today: {
            earnings: todayEarnings,
            deliveries: todayOrders.length,
            distance: todayDistance,
            avgTime: avgDeliveryTime,
            onTimeRate
        },
        week: {
            earnings: weekEarnings,
            deliveries: weekOrders.length,
            distance: weekDistance,
            goalProgress: (weekEarnings / weeklyGoal) * 100
        },
        month: {
            earnings: monthEarnings,
            deliveries: monthOrders.length
        },
        recentOrders: allDeliveredOrders.slice(0, 10)
    }
}

export async function calculateOrderEarnings(order: any, driverLat?: number, driverLng?: number): Promise<number> {
    // Base earning: 80% of delivery fee or minimum ₹30
    let earnings = Math.max(order.deliveryFee * 0.8, 30)

    // Priority orders get 20% bonus
    if (order.isPriority) {
        earnings *= 1.2
    }

    // Note: Distance and time bonuses removed as fields are missing from Order model

    return Math.round(earnings * 100) / 100 // Round to 2 decimal places
}

export async function getDeliveryHistory() {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    const orders = await prisma.order.findMany({
        where: {
            deliveryPartnerId: driver.id,
            status: "DELIVERED"
        },
        include: {
            restaurant: true,
            user: true
        },
        orderBy: { updatedAt: "desc" },
        take: 100
    })

    return orders
}