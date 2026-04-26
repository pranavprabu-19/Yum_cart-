import { auth } from "@/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { AdminDashboard } from "@/components/admin/admin-dashboard"

export const metadata = {
    title: "Admin Dashboard | YumCart",
    description: "YumCart Admin Dashboard"
}

export default async function AdminPage() {
    const session = await auth()
    
    // Redirect to admin login if not authenticated
    if (!session?.user) {
        redirect("/admin/login?callbackUrl=/admin")
    }

    // Check if user has ADMIN role
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true, name: true, email: true }
    })

    // Block non-admin users with access denied page
    if (user?.role !== "ADMIN") {
        redirect("/admin/access-denied")
    }
    
    // Log successful admin access
    console.log(`[ADMIN ACCESS] ✓ ${user.email} accessed admin dashboard at ${new Date().toISOString()}`)

    // Fetch dashboard stats
    const now = new Date()
    const startOfDay = new Date(now.setHours(0, 0, 0, 0))
    const startOfWeek = new Date(now.setDate(now.getDate() - 7))
    const startOfMonth = new Date(now.setMonth(now.getMonth() - 1))

    const [
        totalUsers,
        totalRestaurants,
        totalOrders,
        todayOrders,
        todayRevenue,
        weeklyRevenue,
        monthlyRevenue,
        recentOrders,
        topRestaurants,
        ordersByStatus
    ] = await Promise.all([
        prisma.user.count(),
        prisma.restaurant.count(),
        prisma.order.count(),
        prisma.order.count({
            where: { createdAt: { gte: startOfDay } }
        }),
        prisma.order.aggregate({
            where: { 
                createdAt: { gte: startOfDay },
                status: "DELIVERED"
            },
            _sum: { total: true }
        }),
        prisma.order.aggregate({
            where: { 
                createdAt: { gte: startOfWeek },
                status: "DELIVERED"
            },
            _sum: { total: true }
        }),
        prisma.order.aggregate({
            where: { 
                createdAt: { gte: startOfMonth },
                status: "DELIVERED"
            },
            _sum: { total: true }
        }),
        prisma.order.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            include: {
                user: { select: { name: true, email: true } },
                restaurant: { select: { name: true } }
            }
        }),
        prisma.restaurant.findMany({
            take: 5,
            orderBy: { rating: "desc" },
            select: {
                id: true,
                name: true,
                rating: true,
                _count: { select: { orders: true } }
            }
        }),
        prisma.order.groupBy({
            by: ["status"],
            _count: true
        })
    ])

    const stats = {
        totalUsers,
        totalRestaurants,
        totalOrders,
        todayOrders,
        todayRevenue: todayRevenue._sum.total || 0,
        weeklyRevenue: weeklyRevenue._sum.total || 0,
        monthlyRevenue: monthlyRevenue._sum.total || 0,
        recentOrders,
        topRestaurants: topRestaurants.map(r => ({
            ...r,
            orderCount: r._count.orders
        })),
        ordersByStatus: ordersByStatus.reduce((acc, item) => {
            acc[item.status] = item._count
            return acc
        }, {} as Record<string, number>)
    }

    return <AdminDashboard stats={stats} adminUser={{ name: user.name, email: user.email, role: user.role }} />
}
