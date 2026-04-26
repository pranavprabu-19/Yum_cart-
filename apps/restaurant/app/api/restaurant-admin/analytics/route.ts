import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function GET(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        // Get restaurant admin's restaurant
        const prismaAny = prisma as any
        const restaurantAdmins = prismaAny.restaurantAdmin
            ? await prismaAny.restaurantAdmin.findMany({
                where: { userId: session.user.id },
                include: { restaurant: true }
            })
            : []

        if (restaurantAdmins.length === 0) {
            return NextResponse.json({ error: "Restaurant not found" }, { status: 404 })
        }

        const restaurant = restaurantAdmins[0].restaurant

        // Get date range from query params (optional)
        const { searchParams } = new URL(request.url)
        const startDate = searchParams.get("startDate")
        const endDate = searchParams.get("endDate")

        const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        const end = endDate ? new Date(endDate) : new Date()

        // Fetch orders
        const orders = await (prisma.order.findMany as any)({
            where: {
                restaurantId: restaurant.id,
                createdAt: { gte: start, lte: end }
            },
            include: {
                user: { select: { id: true, name: true } },
                items: {
                    include: { menuItem: { select: { name: true, category: true, price: true } } }
                }
            },
            orderBy: { createdAt: "desc" }
        })

        const completedOrders = orders.filter((o: any) => ["DELIVERED", "COMPLETED"].includes(o.status))
        const totalRevenue = completedOrders.reduce((sum: number, o: any) => sum + o.total, 0)
        const orderCount = orders.length
        const avgOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0

        // Revenue by day
        const revenueByDay: { date: string; revenue: number; orders: number }[] = []
        const dayMap = new Map<string, { revenue: number; orders: number }>()
        
        completedOrders.forEach((order: any) => {
            const date = new Date(order.createdAt).toISOString().split('T')[0]
            const existing = dayMap.get(date) || { revenue: 0, orders: 0 }
            dayMap.set(date, {
                revenue: existing.revenue + order.total,
                orders: existing.orders + 1
            })
        })

        dayMap.forEach((value, date) => {
            const dateObj = new Date(date)
            revenueByDay.push({
                date: dateObj.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
                revenue: value.revenue,
                orders: value.orders
            })
        })

        revenueByDay.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

        // Hourly revenue
        const hourlyRevenue = Array.from({ length: 24 }, (_, hour) => ({
            hour,
            revenue: 0,
            orders: 0
        }))

        completedOrders.forEach((order: any) => {
            const hour = new Date(order.createdAt).getHours()
            hourlyRevenue[hour].revenue += order.total
            hourlyRevenue[hour].orders += 1
        })

        // Status distribution
        const statusCounts: Record<string, number> = {}
        orders.forEach((order: any) => {
            statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
        })

        const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
            status,
            count,
            percentage: (count / orderCount) * 100
        }))

        // Top selling items
        const menuItemSales: Record<string, { name: string; category: string; quantity: number; revenue: number }> = {}
        completedOrders.forEach((order: any) => {
            order.items.forEach((item: any) => {
                const itemId = item.menuItemId || "unknown"
                if (!menuItemSales[itemId]) {
                    menuItemSales[itemId] = {
                        name: item.menuItem?.name || "Unknown",
                        category: item.menuItem?.category || "Other",
                        quantity: 0,
                        revenue: 0
                    }
                }
                menuItemSales[itemId].quantity += item.quantity
                menuItemSales[itemId].revenue += item.price * item.quantity
            })
        })

        const topSellingItems = Object.values(menuItemSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 10)

        return NextResponse.json({
            success: true,
            analytics: {
                revenue: {
                    total: totalRevenue,
                    avgOrderValue,
                    trends: revenueByDay,
                    hourly: hourlyRevenue
                },
                orders: {
                    total: orderCount,
                    completed: completedOrders.length,
                    avgOrderValue,
                    statusDistribution
                },
                menu: {
                    topSellingItems
                }
            }
        })

    } catch (error: any) {
        console.error("Analytics error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to fetch analytics" },
            { status: 500 }
        )
    }
}
