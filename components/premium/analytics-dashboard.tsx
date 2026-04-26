"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    TrendingUp, TrendingDown, IndianRupee, ShoppingBag, Truck, Percent,
    PieChart, BarChart3, Calendar, ChevronRight, Sparkles, Crown, Lightbulb,
    ArrowUpRight, ArrowDownRight, Clock, MapPin, Utensils
} from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { getSpendingAnalytics } from "@/actions/analytics"

interface AnalyticsData {
    summary: {
        totalSpent: number
        orderCount: number
        deliveryFeesSaved: number
        discountsSaved: number
        avgOrderValue: number
        premiumSavings: number
    }
    cuisineBreakdown: { name: string; amount: number; percentage: number }[]
    topRestaurants: { name: string; orders: number; spent: number }[]
    timeBreakdown: { label: string; spent: number; orders: number }[]
    insights: string[]
}

export function AnalyticsDashboard() {
    const [period, setPeriod] = useState<"DAILY" | "WEEKLY" | "MONTHLY">("MONTHLY")
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadAnalytics()
    }, [period])

    const loadAnalytics = async () => {
        setLoading(true)
        try {
            const result = await getSpendingAnalytics(period)
            if (!("error" in result)) {
                setData(result as AnalyticsData)
            }
        } catch (error) {
            console.error("Error loading analytics:", error)
        } finally {
            setLoading(false)
        }
    }

    const maxSpent = data ? Math.max(...data.timeBreakdown.map(t => t.spent)) : 0

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-6">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between"
                >
                    <div>
                        <h1 className="text-3xl font-black text-white mb-1">Spending Analytics</h1>
                        <p className="text-gray-400">Track your food journey and savings</p>
                    </div>
                    
                    {/* Period Selector */}
                    <div className="flex bg-gray-900/80 rounded-xl p-1 border border-white/10">
                        {(["DAILY", "WEEKLY", "MONTHLY"] as const).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                                    period === p
                                        ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg"
                                        : "text-gray-400 hover:text-white"
                                }`}
                            >
                                {p.toLowerCase()}
                            </button>
                        ))}
                    </div>
                </motion.div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-gray-900/80 rounded-2xl h-32 animate-pulse" />
                        ))}
                    </div>
                ) : data ? (
                    <>
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                                { 
                                    label: "Total Spent", 
                                    value: formatPrice(data.summary.totalSpent), 
                                    icon: IndianRupee, 
                                    gradient: "from-blue-500 to-indigo-600",
                                    glow: "shadow-blue-500/30"
                                },
                                { 
                                    label: "Orders", 
                                    value: data.summary.orderCount.toString(), 
                                    icon: ShoppingBag, 
                                    gradient: "from-purple-500 to-pink-600",
                                    glow: "shadow-purple-500/30"
                                },
                                { 
                                    label: "Avg Order", 
                                    value: formatPrice(data.summary.avgOrderValue), 
                                    icon: BarChart3, 
                                    gradient: "from-emerald-500 to-teal-600",
                                    glow: "shadow-emerald-500/30"
                                },
                                { 
                                    label: "You Saved", 
                                    value: formatPrice(data.summary.premiumSavings + data.summary.discountsSaved), 
                                    icon: Sparkles, 
                                    gradient: "from-amber-500 to-orange-600",
                                    glow: "shadow-amber-500/30"
                                }
                            ].map((stat, i) => (
                                <motion.div
                                    key={stat.label}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-5"
                                >
                                    <div className={`absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br ${stat.gradient} opacity-20 rounded-full blur-2xl`} />
                                    <div className="relative z-10">
                                        <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg ${stat.glow} mb-3`}>
                                            <stat.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-1">{stat.label}</p>
                                        <p className="text-2xl font-black text-white">{stat.value}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Savings Breakdown */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="relative overflow-hidden bg-gradient-to-br from-emerald-600/20 to-teal-600/20 rounded-2xl border border-emerald-500/30 p-6"
                        >
                            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                                        <Crown className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Premium Savings</h3>
                                        <p className="text-sm text-emerald-400">Your membership is paying off!</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <Truck className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                                        <p className="text-xl font-bold text-white">{formatPrice(data.summary.deliveryFeesSaved)}</p>
                                        <p className="text-xs text-gray-400">Delivery Fees Saved</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <Percent className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                                        <p className="text-xl font-bold text-white">{formatPrice(data.summary.discountsSaved)}</p>
                                        <p className="text-xs text-gray-400">Discount Savings</p>
                                    </div>
                                    <div className="bg-white/5 rounded-xl p-4 text-center">
                                        <Sparkles className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                                        <p className="text-xl font-bold text-white">{formatPrice(data.summary.premiumSavings)}</p>
                                        <p className="text-xs text-gray-400">Premium Benefits</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Spending Chart */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-blue-400" />
                                    Spending Over Time
                                </h3>
                            </div>
                            
                            <div className="h-48 flex items-end gap-2">
                                {data.timeBreakdown.map((item, i) => (
                                    <motion.div
                                        key={item.label}
                                        initial={{ height: 0 }}
                                        animate={{ height: maxSpent > 0 ? `${(item.spent / maxSpent) * 100}%` : "0%" }}
                                        transition={{ delay: i * 0.05, duration: 0.5 }}
                                        className="flex-1 bg-gradient-to-t from-blue-500 to-indigo-500 rounded-t-lg relative group cursor-pointer min-h-[8px]"
                                    >
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <div className="bg-gray-800 rounded-lg px-3 py-2 text-center shadow-xl">
                                                <p className="text-xs font-bold text-white">{formatPrice(item.spent)}</p>
                                                <p className="text-[10px] text-gray-400">{item.orders} orders</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                            <div className="flex gap-2 mt-2">
                                {data.timeBreakdown.map((item) => (
                                    <div key={item.label} className="flex-1 text-center">
                                        <span className="text-[10px] text-gray-500">{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Cuisine & Restaurant Breakdown */}
                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Cuisine Breakdown */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                                className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                            >
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                                    <PieChart className="w-5 h-5 text-purple-400" />
                                    Cuisine Preferences
                                </h3>
                                <div className="space-y-3">
                                    {data.cuisineBreakdown.slice(0, 5).map((cuisine, i) => (
                                        <div key={cuisine.name} className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-xs font-bold text-white">
                                                {i + 1}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-medium text-white">{cuisine.name}</span>
                                                    <span className="text-sm text-gray-400">{cuisine.percentage.toFixed(0)}%</span>
                                                </div>
                                                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${cuisine.percentage}%` }}
                                                        className="h-full bg-gradient-to-r from-purple-500 to-pink-600 rounded-full"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Top Restaurants */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.7 }}
                                className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                            >
                                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                                    <Utensils className="w-5 h-5 text-orange-400" />
                                    Your Favorites
                                </h3>
                                <div className="space-y-3">
                                    {data.topRestaurants.map((restaurant, i) => (
                                        <div key={restaurant.name} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                                            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center text-sm font-bold text-white">
                                                #{i + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-white truncate">{restaurant.name}</p>
                                                <p className="text-xs text-gray-400">{restaurant.orders} orders</p>
                                            </div>
                                            <span className="text-sm font-bold text-emerald-400">{formatPrice(restaurant.spent)}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>

                        {/* AI Insights */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/30 p-6"
                        >
                            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                                <Lightbulb className="w-5 h-5 text-amber-400" />
                                Personalized Insights
                            </h3>
                            <div className="grid md:grid-cols-2 gap-3">
                                {data.insights.map((insight, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.9 + i * 0.1 }}
                                        className="flex items-start gap-3 bg-white/5 rounded-xl p-3"
                                    >
                                        <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                                        <p className="text-sm text-gray-300">{insight}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                ) : (
                    <div className="text-center py-16">
                        <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-white mb-2">No data available</h3>
                        <p className="text-gray-400">Start ordering to see your analytics!</p>
                    </div>
                )}
            </div>
        </div>
    )
}
