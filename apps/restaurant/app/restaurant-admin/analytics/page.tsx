import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { RestaurantAnalyticsDashboard } from "@/components/restaurant-admin/analytics-dashboard"

export const metadata = {
    title: "Analytics | Restaurant Partner"
}

export default async function RestaurantAnalyticsPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/restaurant-admin/login")
    }

    // Get user basic info
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true }
    })

    if (!user) {
        redirect("/restaurant-admin/login")
    }

    // Get restaurant admin relations
    const prismaAny = prisma as any
    const restaurantAdmins = prismaAny.restaurantAdmin
        ? await prismaAny.restaurantAdmin.findMany({
            where: { userId: user.id },
            include: { restaurant: true }
        })
        : []

    if (user.role !== "RESTAURANT_ADMIN" && restaurantAdmins.length === 0) {
        redirect("/restaurant-admin/login")
    }

    if (restaurantAdmins.length === 0) {
        redirect("/restaurant-admin/onboarding")
    }

    const restaurantAdmin = restaurantAdmins[0]
    const restaurant = restaurantAdmin.restaurant

    // Calculate date ranges
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

    // Fetch all orders for analytics
    const orders = await (prisma.order.findMany as any)({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        include: {
            user: { select: { id: true, name: true } },
            items: {
                include: { menuItem: { select: { name: true, category: true, price: true } } }
            }
        }
    })

    // Calculate revenue analytics
    const completedOrders = orders.filter((o: any) => ["DELIVERED", "COMPLETED"].includes(o.status))
    
    const todayRevenue = completedOrders
        .filter((o: any) => new Date(o.createdAt) >= startOfToday)
        .reduce((sum: number, o: any) => sum + o.total, 0)
    
    const weekRevenue = completedOrders
        .filter((o: any) => new Date(o.createdAt) >= startOfWeek)
        .reduce((sum: number, o: any) => sum + o.total, 0)
    
    const monthRevenue = completedOrders
        .filter((o: any) => new Date(o.createdAt) >= startOfMonth)
        .reduce((sum: number, o: any) => sum + o.total, 0)
    
    const lastMonthRevenue = completedOrders
        .filter((o: any) => {
            const orderDate = new Date(o.createdAt)
            return orderDate >= startOfLastMonth && orderDate < endOfLastMonth
        })
        .reduce((sum: number, o: any) => sum + o.total, 0)

    // Revenue trends (last 30 days)
    const revenueByDay: { date: string; revenue: number; orders: number }[] = []
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate())
        const dateEnd = new Date(dateStart.getTime() + 24 * 60 * 60 * 1000)
        
        const dayOrders = completedOrders.filter((o: any) => {
            const orderDate = new Date(o.createdAt)
            return orderDate >= dateStart && orderDate < dateEnd
        })
        
        revenueByDay.push({
            date: date.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
            revenue: dayOrders.reduce((sum: number, o: any) => sum + o.total, 0),
            orders: dayOrders.length
        })
    }

    // Peak hours analysis (hourly revenue)
    const hourlyRevenue: { hour: number; revenue: number; orders: number }[] = Array.from({ length: 24 }, (_, hour) => ({
        hour,
        revenue: 0,
        orders: 0
    }))
    
    completedOrders.forEach((order: any) => {
        const hour = new Date(order.createdAt).getHours()
        hourlyRevenue[hour].revenue += order.total
        hourlyRevenue[hour].orders += 1
    })

    // Order analytics
    const todayOrdersCount = orders.filter((o: any) => new Date(o.createdAt) >= startOfToday).length
    const weekOrdersCount = orders.filter((o: any) => new Date(o.createdAt) >= startOfWeek).length
    const monthOrdersCount = orders.filter((o: any) => new Date(o.createdAt) >= startOfMonth).length
    
    const avgOrderValue = completedOrders.length > 0 
        ? completedOrders.reduce((sum: number, o: any) => sum + o.total, 0) / completedOrders.length 
        : 0

    // Order status distribution
    const statusCounts: Record<string, number> = {}
    orders.forEach((order: any) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
    })

    const orderStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
        percentage: (count / orders.length) * 100
    }))

    // Cancellation rate
    const cancelledOrders = orders.filter((o: any) => o.status === "CANCELLED").length
    const cancellationRate = orders.length > 0 ? (cancelledOrders / orders.length) * 100 : 0

    // Menu performance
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

    const categoryPerformance: Record<string, { quantity: number; revenue: number }> = {}
    Object.values(menuItemSales).forEach(item => {
        if (!categoryPerformance[item.category]) {
            categoryPerformance[item.category] = { quantity: 0, revenue: 0 }
        }
        categoryPerformance[item.category].quantity += item.quantity
        categoryPerformance[item.category].revenue += item.revenue
    })

    // Customer analytics
    const uniqueCustomers = new Set(orders.map((o: any) => o.userId)).size
    const totalCustomers = orders.length
    const avgCustomerValue = uniqueCustomers > 0 ? monthRevenue / uniqueCustomers : 0

    // Reviews/Ratings
    const reviews = await prisma.review.findMany({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" }
    })

    const ratingDistribution: Record<number, number> = {}
    reviews.forEach(review => {
        ratingDistribution[review.rating] = (ratingDistribution[review.rating] || 0) + 1
    })

    const analyticsData = {
        revenue: {
            today: todayRevenue,
            week: weekRevenue,
            month: monthRevenue,
            lastMonth: lastMonthRevenue,
            trends: revenueByDay,
            hourly: hourlyRevenue,
            growth: lastMonthRevenue > 0 ? ((monthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0
        },
        orders: {
            today: todayOrdersCount,
            week: weekOrdersCount,
            month: monthOrdersCount,
            total: orders.length,
            avgOrderValue,
            statusDistribution: orderStatusDistribution,
            cancellationRate,
            completionRate: orders.length > 0 ? ((completedOrders.length / orders.length) * 100) : 0
        },
        menu: {
            topSellingItems,
            categoryPerformance: Object.entries(categoryPerformance).map(([category, data]) => ({
                category,
                ...data
            }))
        },
        customers: {
            unique: uniqueCustomers,
            total: totalCustomers,
            avgValue: avgCustomerValue
        },
        ratings: {
            average: restaurant.rating || 0,
            count: reviews.length,
            distribution: Object.entries(ratingDistribution).map(([rating, count]) => ({
                rating: parseInt(rating),
                count,
                percentage: reviews.length > 0 ? (count / reviews.length) * 100 : 0
            }))
        }
    }

    return (
        <RestaurantAnalyticsDashboard 
            analytics={analyticsData}
            restaurantName={restaurant.name}
        />
    )
}
