"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"

// Get user's spending analytics
export async function getSpendingAnalytics(period: "DAILY" | "WEEKLY" | "MONTHLY" = "MONTHLY") {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const userId = session.user.id
        const now = new Date()
        let startDate: Date

        switch (period) {
            case "DAILY":
                startDate = new Date(now.setDate(now.getDate() - 30)) // Last 30 days
                break
            case "WEEKLY":
                startDate = new Date(now.setDate(now.getDate() - 84)) // Last 12 weeks
                break
            case "MONTHLY":
            default:
                startDate = new Date(now.setMonth(now.getMonth() - 12)) // Last 12 months
                break
        }

        // Get orders within period
        const orders = await prisma.order.findMany({
            where: {
                userId,
                status: "DELIVERED",
                createdAt: { gte: startDate }
            },
            include: {
                restaurant: true,
                items: {
                    include: { menuItem: true }
                }
            },
            orderBy: { createdAt: "desc" }
        })

        // Calculate totals
        const totalSpent = orders.reduce((sum, o) => sum + o.total, 0)
        const orderCount = orders.length
        const deliveryFeesSaved = orders.filter(o => o.isPriority).reduce((sum, o) => sum + o.deliveryFee, 0)
        const discountsSaved = orders.reduce((sum, o) => sum + o.discount, 0)
        const avgOrderValue = orderCount > 0 ? totalSpent / orderCount : 0

        // Cuisine breakdown
        const cuisineMap = new Map<string, number>()
        orders.forEach(order => {
            const cuisine = order.restaurant.cuisine || "Other"
            cuisineMap.set(cuisine, (cuisineMap.get(cuisine) || 0) + order.total)
        })

        const cuisineBreakdown = Array.from(cuisineMap.entries())
            .map(([name, amount]) => ({ name, amount, percentage: (amount / totalSpent) * 100 }))
            .sort((a, b) => b.amount - a.amount)

        // Restaurant breakdown
        const restaurantMap = new Map<string, { name: string; orders: number; spent: number }>()
        orders.forEach(order => {
            const existing = restaurantMap.get(order.restaurantId) || { 
                name: order.restaurant.name, 
                orders: 0, 
                spent: 0 
            }
            restaurantMap.set(order.restaurantId, {
                name: existing.name,
                orders: existing.orders + 1,
                spent: existing.spent + order.total
            })
        })

        const topRestaurants = Array.from(restaurantMap.values())
            .sort((a, b) => b.spent - a.spent)
            .slice(0, 5)

        // Time-based breakdown
        const timeBreakdown = generateTimeBreakdown(orders, period)

        // Get premium savings
        const premiumSavings = await calculatePremiumSavings(userId)

        return {
            summary: {
                totalSpent,
                orderCount,
                deliveryFeesSaved,
                discountsSaved,
                avgOrderValue,
                premiumSavings: premiumSavings.total
            },
            cuisineBreakdown,
            topRestaurants,
            timeBreakdown,
            insights: generateInsights(orders, cuisineBreakdown, avgOrderValue)
        }
    } catch (error) {
        console.error("Error fetching analytics:", error)
        return { error: "Failed to fetch analytics" }
    }
}

// Generate time-based breakdown for charts
function generateTimeBreakdown(orders: any[], period: string) {
    const breakdown: { label: string; spent: number; orders: number }[] = []
    const now = new Date()

    if (period === "DAILY") {
        // Last 30 days
        for (let i = 29; i >= 0; i--) {
            const date = new Date(now)
            date.setDate(date.getDate() - i)
            const dateStr = date.toISOString().split("T")[0]
            
            const dayOrders = orders.filter(o => 
                o.createdAt.toISOString().split("T")[0] === dateStr
            )
            
            breakdown.push({
                label: date.toLocaleDateString("en-US", { day: "numeric", month: "short" }),
                spent: dayOrders.reduce((sum, o) => sum + o.total, 0),
                orders: dayOrders.length
            })
        }
    } else if (period === "WEEKLY") {
        // Last 12 weeks
        for (let i = 11; i >= 0; i--) {
            const weekStart = new Date(now)
            weekStart.setDate(weekStart.getDate() - (i * 7) - weekStart.getDay())
            const weekEnd = new Date(weekStart)
            weekEnd.setDate(weekEnd.getDate() + 6)

            const weekOrders = orders.filter(o => 
                o.createdAt >= weekStart && o.createdAt <= weekEnd
            )

            breakdown.push({
                label: `Week ${12 - i}`,
                spent: weekOrders.reduce((sum, o) => sum + o.total, 0),
                orders: weekOrders.length
            })
        }
    } else {
        // Last 12 months
        for (let i = 11; i >= 0; i--) {
            const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)

            const monthOrders = orders.filter(o => 
                o.createdAt >= month && o.createdAt <= monthEnd
            )

            breakdown.push({
                label: month.toLocaleDateString("en-US", { month: "short" }),
                spent: monthOrders.reduce((sum, o) => sum + o.total, 0),
                orders: monthOrders.length
            })
        }
    }

    return breakdown
}

// Calculate premium savings
async function calculatePremiumSavings(userId: string) {
    const subscription = await prisma.premiumSubscription.findUnique({
        where: { userId }
    })

    if (!subscription || subscription.status !== "ACTIVE") {
        return { total: 0, deliveryFees: 0, priorityBonus: 0 }
    }

    const orders = await prisma.order.findMany({
        where: {
            userId,
            status: "DELIVERED",
            createdAt: { gte: subscription.startDate }
        }
    })

    const deliveryFeesSaved = orders.reduce((sum, o) => sum + (o.isPriority ? o.deliveryFee : 0), 0)
    const priorityBonus = orders.filter(o => o.isPriority).length * 10 // ₹10 estimated time savings per priority order

    return {
        total: deliveryFeesSaved + priorityBonus,
        deliveryFees: deliveryFeesSaved,
        priorityBonus
    }
}

// Generate AI-like insights
function generateInsights(orders: any[], cuisineBreakdown: any[], avgOrderValue: number) {
    const insights: string[] = []

    if (orders.length === 0) {
        return ["Start ordering to see personalized insights!"]
    }

    // Top cuisine insight
    if (cuisineBreakdown.length > 0) {
        insights.push(`You love ${cuisineBreakdown[0].name}! It makes up ${cuisineBreakdown[0].percentage.toFixed(0)}% of your orders.`)
    }

    // Order frequency
    const daysSpan = Math.ceil((new Date().getTime() - orders[orders.length - 1].createdAt.getTime()) / (1000 * 60 * 60 * 24))
    const ordersPerWeek = (orders.length / daysSpan) * 7
    if (ordersPerWeek > 3) {
        insights.push(`You're a frequent orderer! About ${ordersPerWeek.toFixed(1)} orders per week.`)
    }

    // Average order value insight
    if (avgOrderValue > 500) {
        insights.push(`Your average order of ₹${avgOrderValue.toFixed(0)} suggests you enjoy premium meals.`)
    } else if (avgOrderValue < 200) {
        insights.push(`Great budget management! Your average order is just ₹${avgOrderValue.toFixed(0)}.`)
    }

    // Weekend ordering
    const weekendOrders = orders.filter(o => {
        const day = o.createdAt.getDay()
        return day === 0 || day === 6
    }).length
    const weekendPercentage = (weekendOrders / orders.length) * 100
    if (weekendPercentage > 40) {
        insights.push(`Weekend foodie alert! ${weekendPercentage.toFixed(0)}% of your orders are on weekends.`)
    }

    return insights.slice(0, 4)
}

// Get order history for analytics
export async function getOrderHistory(page: number = 1, limit: number = 10) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { orders: [], total: 0 }
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where: { userId: session.user.id },
                include: {
                    restaurant: true,
                    items: {
                        include: { menuItem: true }
                    }
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit
            }),
            prisma.order.count({
                where: { userId: session.user.id }
            })
        ])

        return { orders, total, pages: Math.ceil(total / limit) }
    } catch (error) {
        console.error("Error fetching order history:", error)
        return { orders: [], total: 0, pages: 0 }
    }
}
