import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { RestaurantDashboard } from "../../components/restaurant-dashboard"

export const metadata = {
    title: "Dashboard | Restaurant Partner"
}

export default async function RestaurantAdminPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/restaurant-admin/login")
    }

    // Get user basic info
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true, name: true }
    })

    if (!user) {
        redirect("/restaurant-admin/login")
    }

    // Get restaurant admin relations separately (to avoid TypeScript issues during transition)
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

    // If user has no restaurants yet, redirect to onboarding
    if (restaurantAdmins.length === 0) {
        redirect("/restaurant-admin/onboarding")
    }

    // Get the first restaurant (or implement restaurant selector for multiple)
    const restaurantAdmin = restaurantAdmins[0]
    const restaurant = restaurantAdmin.restaurant

    // Fetch dashboard stats
    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
        todayOrders,
        todayRevenue,
        weeklyRevenue,
        monthlyRevenue,
        pendingOrders,
        recentOrders,
        totalOrders,
        avgRating,
        topItems
    ] = await Promise.all([
        // Today's orders count
        prisma.order.count({
            where: {
                restaurantId: restaurant.id,
                createdAt: { gte: startOfDay }
            }
        }),
        // Today's revenue
        prisma.order.aggregate({
            where: {
                restaurantId: restaurant.id,
                createdAt: { gte: startOfDay },
                status: { in: ["DELIVERED", "COMPLETED"] }
            },
            _sum: { total: true }
        }),
        // Weekly revenue
        prisma.order.aggregate({
            where: {
                restaurantId: restaurant.id,
                createdAt: { gte: startOfWeek },
                status: { in: ["DELIVERED", "COMPLETED"] }
            },
            _sum: { total: true }
        }),
        // Monthly revenue
        prisma.order.aggregate({
            where: {
                restaurantId: restaurant.id,
                createdAt: { gte: startOfMonth },
                status: { in: ["DELIVERED", "COMPLETED"] }
            },
            _sum: { total: true }
        }),
        // Pending orders
        prisma.order.count({
            where: {
                restaurantId: restaurant.id,
                status: { in: ["PENDING", "CONFIRMED", "PREPARING"] }
            }
        }),
        // Recent orders
        prisma.order.findMany({
            where: { restaurantId: restaurant.id },
            take: 10,
            orderBy: { createdAt: "desc" },
            include: {
                user: { select: { name: true, phone: true } },
                items: {
                    include: { menuItem: { select: { name: true } } }
                }
            }
        }),
        // Total orders
        prisma.order.count({
            where: { restaurantId: restaurant.id }
        }),
        // Average rating
        prisma.review.aggregate({
            where: { restaurantId: restaurant.id },
            _avg: { rating: true }
        }),
        // Top selling items
        prisma.orderItem.groupBy({
            by: ["menuItemId"],
            where: {
                order: {
                    restaurantId: restaurant.id,
                    status: { in: ["DELIVERED", "COMPLETED"] }
                }
            },
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: "desc" } },
            take: 5
        })
    ])

    // Get menu item details for top items
    const topItemDetails = await prisma.menuItem.findMany({
        where: {
            id: { in: topItems.map(item => item.menuItemId) }
        },
        select: { id: true, name: true, price: true, image: true }
    })

    // Fetch all orders for analytics and reports
    const allOrders = await (prisma.order.findMany as any)({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        include: {
            user: { select: { id: true, name: true, phone: true, email: true } },
            items: {
                include: { menuItem: { select: { name: true, category: true, price: true } } }
            },
            invoice: true
        }
    })

    // Calculate analytics data
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
    const completedOrders = allOrders.filter((o: any) => ["DELIVERED", "COMPLETED"].includes(o.status))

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

    const monthOrdersCount = allOrders.filter((o: any) => new Date(o.createdAt) >= startOfMonth).length
    const avgOrderValue = completedOrders.length > 0
        ? completedOrders.reduce((sum: number, o: any) => sum + o.total, 0) / completedOrders.length
        : 0

    // Order status distribution
    const statusCounts: Record<string, number> = {}
    allOrders.forEach((order: any) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
    })

    const orderStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
        percentage: (count / allOrders.length) * 100
    }))

    const cancelledOrders = allOrders.filter((o: any) => o.status === "CANCELLED").length
    const cancellationRate = allOrders.length > 0 ? (cancelledOrders / allOrders.length) * 100 : 0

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
    const uniqueCustomers = new Set(allOrders.map((o: any) => o.userId)).size
    const avgCustomerValue = uniqueCustomers > 0 ? (monthlyRevenue._sum.total || 0) / uniqueCustomers : 0

    // Reviews/Ratings
    const reviews = await prisma.review.findMany({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        include: {
            user: { select: { name: true } }
        }
    })

    const ratingDistribution: Record<number, number> = {}
    reviews.forEach(review => {
        ratingDistribution[review.rating] = (ratingDistribution[review.rating] || 0) + 1
    })

    // Fetch invoices for reports
    const invoices = await prisma.invoice.findMany({
        where: {
            order: {
                restaurantId: restaurant.id
            }
        },
        orderBy: { createdAt: "desc" },
        include: {
            order: {
                select: { id: true, createdAt: true, status: true }
            }
        }
    })

    // Format restaurant data for settings
    const restaurantData = {
        id: restaurant.id,
        name: restaurant.name,
        description: restaurant.description || "",
        phone: restaurant.phone || "",
        email: restaurant.email || "",
        website: restaurant.website || "",
        address: restaurant.address,
        addressLine2: restaurant.addressLine2 || "",
        city: restaurant.city || "",
        state: restaurant.state || "",
        pincode: restaurant.pincode || "",
        country: restaurant.country || "India",
        gstin: restaurant.gstin || "",
        panNumber: restaurant.panNumber || "",
        fssaiLicense: restaurant.fssaiLicense || "",
        upiId: restaurant.upiId || "",
        bankAccountName: restaurant.bankAccountName || "",
        bankAccountNo: restaurant.bankAccountNo || "",
        bankName: restaurant.bankName || "",
        bankIfsc: restaurant.bankIfsc || "",
        bankBranch: restaurant.bankBranch || "",
        openTime: restaurant.openTime || "09:00",
        closeTime: restaurant.closeTime || "22:00",
        workingDays: restaurant.workingDays || "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
        isOpen: restaurant.isOpen,
        autoAcceptOrders: restaurant.autoAcceptOrders,
        avgPrepTime: restaurant.avgPrepTime || 30,
        minOrderAmount: restaurant.minOrderAmount || 100,
        maxOrderAmount: restaurant.maxOrderAmount || null,
        deliveryRadius: restaurant.deliveryRadius || 10,
        cuisine: restaurant.cuisine || "",
        restaurantType: restaurant.restaurantType || "RESTAURANT",
        hasDineIn: restaurant.hasDineIn,
        hasTakeaway: restaurant.hasTakeaway,
        hasDelivery: restaurant.hasDelivery,
        status: restaurant.status || "PENDING"
    }

    const analyticsData = {
        revenue: {
            today: todayRevenue._sum.total || 0,
            week: weeklyRevenue._sum.total || 0,
            month: monthlyRevenue._sum.total || 0,
            lastMonth: lastMonthRevenue,
            trends: revenueByDay,
            hourly: hourlyRevenue,
            growth: lastMonthRevenue > 0 ? (((monthlyRevenue._sum.total || 0) - lastMonthRevenue) / lastMonthRevenue) * 100 : 0
        },
        orders: {
            today: todayOrders,
            week: allOrders.filter((o: any) => new Date(o.createdAt) >= startOfWeek).length,
            month: monthOrdersCount,
            total: allOrders.length,
            avgOrderValue,
            statusDistribution: orderStatusDistribution,
            cancellationRate,
            completionRate: allOrders.length > 0 ? ((completedOrders.length / allOrders.length) * 100) : 0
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
            total: allOrders.length,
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

    const stats = {
        restaurant: {
            id: restaurant.id,
            name: restaurant.name,
            image: restaurant.image,
            status: restaurant.status,
            isOpen: restaurant.isOpen,
            rating: restaurant.rating,
            reviewCount: restaurant.reviewCount
        },
        todayOrders,
        todayRevenue: todayRevenue._sum.total || 0,
        weeklyRevenue: weeklyRevenue._sum.total || 0,
        monthlyRevenue: monthlyRevenue._sum.total || 0,
        pendingOrders,
        totalOrders,
        avgRating: avgRating._avg.rating || restaurant.rating,
        recentOrders: recentOrders.map(order => ({
            id: order.id,
            status: order.status,
            total: order.total,
            createdAt: order.createdAt,
            customerName: order.user.name,
            customerPhone: order.user.phone,
            items: order.items.map(item => ({
                name: item.menuItem.name,
                quantity: item.quantity
            }))
        })),
        topItems: topItems.map(item => {
            const details = topItemDetails.find(d => d.id === item.menuItemId)
            return {
                id: item.menuItemId,
                name: details?.name || "Unknown",
                price: details?.price || 0,
                image: details?.image ?? null,
                totalSold: item._sum.quantity || 0
            }
        }),
        userRole: restaurantAdmin.role
    }

    return (
        <RestaurantDashboard
            stats={stats}
            analytics={analyticsData}
            restaurantData={restaurantData}
            orders={allOrders}
            invoices={invoices}
            reviews={reviews}
        />
    )
}
