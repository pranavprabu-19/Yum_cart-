"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
    Users, Store, ShoppingBag, IndianRupee, TrendingUp, TrendingDown,
    BarChart3, PieChart, Clock, CheckCircle, XCircle, Package,
    Eye, MoreVertical, RefreshCw, Calendar, ArrowUpRight, Filter
} from "lucide-react"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"

interface Order {
    id: string
    total: number
    status: string
    createdAt: string | Date
    user: { name: string | null; email: string | null }
    restaurant: { name: string }
}

interface Restaurant {
    id: string
    name: string
    rating: number
    orderCount: number
}

interface AdminStats {
    totalUsers: number
    totalRestaurants: number
    totalOrders: number
    todayOrders: number
    todayRevenue: number
    weeklyRevenue: number
    monthlyRevenue: number
    recentOrders: Order[]
    topRestaurants: Restaurant[]
    ordersByStatus: Record<string, number>
}

interface AdminDashboardProps {
    stats: AdminStats
    adminUser?: {
        name: string | null
        email: string
        role?: string
    }
}

const statusColors: Record<string, { bg: string; text: string }> = {
    "PENDING": { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600" },
    "CONFIRMED": { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-600" },
    "PREPARING": { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-600" },
    "READY": { bg: "bg-indigo-100 dark:bg-indigo-900/30", text: "text-indigo-600" },
    "PICKED_UP": { bg: "bg-cyan-100 dark:bg-cyan-900/30", text: "text-cyan-600" },
    "DELIVERED": { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-600" },
    "CANCELLED": { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-600" }
}

export function AdminDashboard({ stats, adminUser }: AdminDashboardProps) {
    const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("today")

    const revenue = timeRange === "today" 
        ? stats.todayRevenue 
        : timeRange === "week" 
            ? stats.weeklyRevenue 
            : stats.monthlyRevenue

    const statCards = [
        { 
            label: "Total Users", 
            value: stats.totalUsers.toLocaleString(), 
            icon: Users, 
            color: "blue",
            trend: "+12%",
            trendUp: true
        },
        { 
            label: "Restaurants", 
            value: stats.totalRestaurants.toLocaleString(), 
            icon: Store, 
            color: "purple",
            trend: "+5%",
            trendUp: true
        },
        { 
            label: "Total Orders", 
            value: stats.totalOrders.toLocaleString(), 
            icon: ShoppingBag, 
            color: "orange",
            trend: "+23%",
            trendUp: true
        },
        { 
            label: "Today's Orders", 
            value: stats.todayOrders.toLocaleString(), 
            icon: Package, 
            color: "emerald",
            trend: stats.todayOrders > 10 ? "+15%" : "-5%",
            trendUp: stats.todayOrders > 10
        }
    ]

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Header */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                        <p className="text-sm text-gray-500">
                            Welcome back{adminUser?.name ? `, ${adminUser.name}` : ""}! Here's what's happening with YumCart.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value as any)}
                            className="bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-4 py-2 text-sm font-medium"
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                        </select>
                        <button className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                            <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                        >
                            <div className="flex items-start justify-between">
                                <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-xl flex items-center justify-center`}>
                                    <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                                </div>
                                <span className={`flex items-center gap-1 text-xs font-bold ${stat.trendUp ? "text-emerald-500" : "text-red-500"}`}>
                                    {stat.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                    {stat.trend}
                                </span>
                            </div>
                            <div className="mt-4">
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                                <p className="text-sm text-gray-500">{stat.label}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Revenue Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white"
                >
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-white/70 text-sm font-medium mb-1">
                                {timeRange === "today" ? "Today's" : timeRange === "week" ? "Weekly" : "Monthly"} Revenue
                            </p>
                            <p className="text-4xl font-black">{formatPrice(revenue)}</p>
                            <p className="text-white/60 text-sm mt-2">
                                {stats.todayOrders} orders today
                            </p>
                        </div>
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                            <IndianRupee className="w-8 h-8" />
                        </div>
                    </div>
                </motion.div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Order Status Distribution */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                    >
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-purple-500" />
                            Orders by Status
                        </h3>
                        <div className="space-y-3">
                            {Object.entries(stats.ordersByStatus).map(([status, count]) => {
                                const colors = statusColors[status] || statusColors["PENDING"]
                                const percentage = Math.round((count / stats.totalOrders) * 100)
                                
                                return (
                                    <div key={status} className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${colors.bg.replace("bg-", "bg-").replace("-100", "-500").replace("-900/30", "-500")}`} />
                                        <span className="flex-1 text-sm text-gray-600 dark:text-gray-300">{status}</span>
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">{count}</span>
                                        <span className="text-xs text-gray-400">({percentage}%)</span>
                                    </div>
                                )
                            })}
                        </div>
                    </motion.div>

                    {/* Top Restaurants */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                    >
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Store className="w-5 h-5 text-orange-500" />
                            Top Restaurants
                        </h3>
                        <div className="space-y-4">
                            {stats.topRestaurants.map((restaurant, i) => (
                                <div key={restaurant.id} className="flex items-center gap-3">
                                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                                        i === 0 ? "bg-amber-100 text-amber-600" :
                                        i === 1 ? "bg-gray-100 text-gray-600" :
                                        i === 2 ? "bg-orange-100 text-orange-600" :
                                        "bg-gray-50 text-gray-400"
                                    }`}>
                                        #{i + 1}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 dark:text-white truncate">{restaurant.name}</p>
                                        <p className="text-xs text-gray-500">{restaurant.orderCount} orders</p>
                                    </div>
                                    <span className="text-sm font-bold text-amber-500">★ {restaurant.rating.toFixed(1)}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Quick Actions - Full access for ADMIN role */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900 dark:text-white">Quick Actions</h3>
                            {adminUser?.role === "ADMIN" && (
                                <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-600 px-2 py-1 rounded-full font-bold">
                                    SUPER ADMIN
                                </span>
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: "View Orders", href: "/admin/orders", icon: ShoppingBag, color: "orange", adminOnly: false },
                                { label: "Restaurants", href: "/admin/restaurants", icon: Store, color: "purple", adminOnly: true },
                                { label: "Users", href: "/admin/users", icon: Users, color: "blue", adminOnly: true },
                                { label: "Analytics", href: "/admin/analytics", icon: BarChart3, color: "emerald", adminOnly: true },
                                { label: "Invoices", href: "/admin/invoices", icon: Eye, color: "cyan", adminOnly: true },
                                { label: "Settings", href: "/admin/settings", icon: Filter, color: "gray", adminOnly: true }
                            ].filter(action => !action.adminOnly || adminUser?.role === "ADMIN").map((action) => (
                                <Link
                                    key={action.label}
                                    href={action.href}
                                    className={`flex flex-col items-center gap-2 p-4 rounded-xl bg-${action.color}-50 dark:bg-${action.color}-900/20 hover:bg-${action.color}-100 dark:hover:bg-${action.color}-900/30 transition-colors`}
                                >
                                    <action.icon className={`w-6 h-6 text-${action.color}-600`} />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{action.label}</span>
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Recent Orders */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-500" />
                            Recent Orders
                        </h3>
                        <Link href="/admin/orders" className="text-sm text-orange-500 font-medium hover:underline flex items-center gap-1">
                            View All <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-800/50">
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Order ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Restaurant</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Time</th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {stats.recentOrders.map((order) => {
                                    const colors = statusColors[order.status] || statusColors["PENDING"]
                                    return (
                                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                            <td className="px-6 py-4">
                                                <span className="font-mono text-sm text-gray-900 dark:text-white">
                                                    #{order.id.slice(-8).toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{order.user.name || "Guest"}</p>
                                                    <p className="text-xs text-gray-500">{order.user.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                {order.restaurant.name}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                                {formatPrice(order.total)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${colors.bg} ${colors.text}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(order.createdAt).toLocaleTimeString("en-IN", { 
                                                    hour: "numeric", 
                                                    minute: "2-digit" 
                                                })}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link
                                                    href={`/admin/orders/${order.id}`}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg inline-flex"
                                                >
                                                    <Eye className="w-4 h-4 text-gray-500" />
                                                </Link>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
