"use client"

import { useState, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import {
    TrendingUp, TrendingDown, IndianRupee, ShoppingBag, Clock, BarChart3,
    PieChart, Calendar, Percent, Utensils, Users, Star, AlertCircle,
    ArrowUpRight, ArrowDownRight
} from "lucide-react"
import {
    LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts"
import { formatPrice } from "@yum-cart/lib"

interface RevenueData {
    today: number
    week: number
    month: number
    lastMonth: number
    trends: Array<{ date: string; revenue: number; orders: number }>
    hourly: Array<{ hour: number; revenue: number; orders: number }>
    growth: number
}

interface OrdersData {
    today: number
    week: number
    month: number
    total: number
    avgOrderValue: number
    statusDistribution: Array<{ status: string; count: number; percentage: number }>
    cancellationRate: number
    completionRate: number
}

interface MenuData {
    topSellingItems: Array<{ name: string; category: string; quantity: number; revenue: number }>
    categoryPerformance: Array<{ category: string; quantity: number; revenue: number }>
}

interface CustomersData {
    unique: number
    total: number
    avgValue: number
}

interface RatingsData {
    average: number
    count: number
    distribution: Array<{ rating: number; count: number; percentage: number }>
}

interface AnalyticsData {
    revenue: RevenueData
    orders: OrdersData
    menu: MenuData
    customers: CustomersData
    ratings: RatingsData
}

interface Props {
    analytics: AnalyticsData
    restaurantName: string
}

type Period = "today" | "week" | "month"

const COLORS = ['#f97316', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b']

export function RestaurantAnalyticsDashboard({ analytics, restaurantName }: Props) {
    const [mounted, setMounted] = useState(false)
    const [period, setPeriod] = useState<Period>("month")

    useEffect(() => {
        setMounted(true)
    }, [])

    const revenueGrowth = analytics.revenue.growth
    const revenueGrowthColor = revenueGrowth >= 0 ? "text-green-600" : "text-red-600"
    const revenueGrowthIcon = revenueGrowth >= 0 ? TrendingUp : TrendingDown

    const revenue = period === "today" ? analytics.revenue.today :
        period === "week" ? analytics.revenue.week :
            analytics.revenue.month

    const orders = period === "today" ? analytics.orders.today :
        period === "week" ? analytics.orders.week :
            analytics.orders.month

    // Format hourly data for chart
    const hourlyChartData = analytics.revenue.hourly.map(h => ({
        hour: `${h.hour}:00`,
        revenue: h.revenue,
        orders: h.orders
    }))

    // Status distribution colors
    const statusColors: Record<string, string> = {
        "DELIVERED": "#10b981",
        "COMPLETED": "#10b981",
        "PREPARING": "#8b5cf6",
        "CONFIRMED": "#3b82f6",
        "PENDING": "#f59e0b",
        "CANCELLED": "#ef4444"
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Analytics Dashboard
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Performance insights for {restaurantName}
                    </p>
                </div>

                {/* Period Selector */}
                <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
                    {(["today", "week", "month"] as Period[]).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${period === p
                                ? "bg-orange-500 text-white"
                                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                                }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" />
                        </div>
                        {revenueGrowth !== 0 && (
                            <div className={`flex items-center gap-1 text-sm ${revenueGrowthColor}`}>
                                {revenueGrowth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                {Math.abs(revenueGrowth).toFixed(1)}%
                            </div>
                        )}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Revenue</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatPrice(revenue)}</p>
                    <p className="text-xs text-gray-400 mt-1">
                        vs last {period === "today" ? "day" : period === "week" ? "week" : "month"}
                    </p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Orders</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{orders}</p>
                    <p className="text-xs text-gray-400 mt-1">Completed orders</p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Avg Order Value</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {formatPrice(analytics.orders.avgOrderValue)}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Per order</p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.3 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                            <Percent className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Completion Rate</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {analytics.orders.completionRate.toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Order success rate</p>
                </motion.div>
            </div>

            {/* Revenue Trends Chart */}
            <motion.div
                initial={mounted ? { opacity: 0, y: 20 } : false}
                animate={mounted ? { opacity: 1, y: 0 } : false}
                transition={{ delay: 0.4 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Revenue Trends (Last 30 Days)
                </h3>
                {analytics.revenue.trends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={analytics.revenue.trends}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                                dataKey="date"
                                stroke="#6b7280"
                                style={{ fontSize: '12px' }}
                            />
                            <YAxis
                                stroke="#6b7280"
                                style={{ fontSize: '12px' }}
                                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px'
                                }}
                                formatter={(value: any) => formatPrice(Number(value ?? 0))}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="revenue"
                                stroke="#f97316"
                                strokeWidth={2}
                                name="Revenue"
                                dot={false}
                            />
                            <Line
                                type="monotone"
                                dataKey="orders"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                name="Orders"
                                dot={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                        <div className="text-center">
                            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No revenue data available</p>
                        </div>
                    </div>
                )}
            </motion.div>

            {/* Peak Hours Chart */}
            <motion.div
                initial={mounted ? { opacity: 0, y: 20 } : false}
                animate={mounted ? { opacity: 1, y: 0 } : false}
                transition={{ delay: 0.5 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Peak Hours Analysis
                </h3>
                {hourlyChartData.some(h => h.revenue > 0) ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={hourlyChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                                dataKey="hour"
                                stroke="#6b7280"
                                style={{ fontSize: '11px' }}
                                angle={-45}
                                textAnchor="end"
                                height={80}
                            />
                            <YAxis
                                stroke="#6b7280"
                                style={{ fontSize: '12px' }}
                                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px'
                                }}
                                formatter={(value: any) => formatPrice(Number(value ?? 0))}
                            />
                            <Legend />
                            <Bar dataKey="revenue" fill="#f97316" name="Revenue" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                        <div className="text-center">
                            <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No hourly data available</p>
                        </div>
                    </div>
                )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Order Status Distribution */}
                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.6 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Order Status Distribution
                    </h3>
                    {analytics.orders.statusDistribution.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <RechartsPieChart>
                                <Pie
                                    data={analytics.orders.statusDistribution.map(s => ({
                                        name: s.status,
                                        value: s.count
                                    }))}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {analytics.orders.statusDistribution.map((status, index) => (
                                        <Cell
                                            key={status.status}
                                            fill={statusColors[status.status] || COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: any) => `${Number(value ?? 0)} (${((Number(value ?? 0) / analytics.orders.total) * 100).toFixed(1)}%)`}
                                />
                                <Legend />
                            </RechartsPieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            <PieChart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No order data</p>
                        </div>
                    )}
                </motion.div>

                {/* Top Selling Items */}
                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.7 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Top Selling Items
                    </h3>
                    {analytics.menu.topSellingItems.length > 0 ? (
                        <div className="space-y-3">
                            {analytics.menu.topSellingItems.slice(0, 5).map((item, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                                            <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                                                {index + 1}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            {formatPrice(item.revenue)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">
                            <Utensils className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No menu data</p>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Additional Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-3">
                        <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <h4 className="font-semibold text-gray-900 dark:text-white">Customers</h4>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.customers.unique}</p>
                    <p className="text-sm text-gray-500">Unique customers</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-3">
                        <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                        <h4 className="font-semibold text-gray-900 dark:text-white">Rating</h4>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {analytics.ratings.average.toFixed(1)}
                    </p>
                    <p className="text-sm text-gray-500">{analytics.ratings.count} reviews</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-3">
                        <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                        <h4 className="font-semibold text-gray-900 dark:text-white">Cancellation</h4>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {analytics.orders.cancellationRate.toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-500">Cancellation rate</p>
                </div>
            </div>
        </div>
    )
}
