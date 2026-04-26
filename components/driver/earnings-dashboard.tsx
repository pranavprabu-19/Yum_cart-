"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    TrendingUp, TrendingDown, IndianRupee, Calendar, ChevronRight, 
    Target, Zap, Clock, Award, Flame, Star, Gift, ChevronDown,
    ArrowUpRight, ArrowDownRight, Sparkles
} from "lucide-react"
import { formatPrice } from "@/lib/utils"

interface EarningsDashboardProps {
    stats: {
        totalEarnings: number
        totalDeliveries: number
        rating: number
        ratingCount: number
        today: {
            earnings: number
            deliveries: number
            distance: number
            avgTime: number
        }
        week: {
            earnings: number
            deliveries: number
            distance: number
        }
        month: {
            earnings: number
            deliveries: number
        }
    }
}

export function EarningsDashboard({ stats }: EarningsDashboardProps) {
    const [selectedPeriod, setSelectedPeriod] = useState<"today" | "week" | "month">("today")
    const [showGoalEditor, setShowGoalEditor] = useState(false)

    // Mock data for chart visualization
    const weeklyData = [
        { day: "Mon", earnings: 850, orders: 12 },
        { day: "Tue", earnings: 1200, orders: 18 },
        { day: "Wed", earnings: 950, orders: 14 },
        { day: "Thu", earnings: 1400, orders: 20 },
        { day: "Fri", earnings: 1100, orders: 16 },
        { day: "Sat", earnings: 1800, orders: 25 },
        { day: "Sun", earnings: stats.today.earnings, orders: stats.today.deliveries }
    ]

    const maxEarnings = Math.max(...weeklyData.map(d => d.earnings))
    const dailyGoal = 1500
    const todayProgress = (stats.today.earnings / dailyGoal) * 100

    // Incentives
    const incentives = [
        { 
            title: "Peak Hour Bonus", 
            description: "Earn extra ₹50 per order between 7-10 PM",
            bonus: "₹50/order",
            gradient: "from-orange-500 to-red-600",
            icon: Zap,
            progress: 60,
            remaining: "2 hours left"
        },
        { 
            title: "Weekend Warrior", 
            description: "Complete 20 deliveries this weekend",
            bonus: "₹500",
            gradient: "from-purple-500 to-pink-600",
            icon: Award,
            progress: 45,
            remaining: "9 more deliveries"
        },
        { 
            title: "Perfect Ratings", 
            description: "Maintain 5-star rating for 10 orders",
            bonus: "₹200",
            gradient: "from-emerald-500 to-teal-600",
            icon: Star,
            progress: 80,
            remaining: "2 more orders"
        }
    ]

    return (
        <div className="space-y-5 p-4">
            {/* Header with Period Selector */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-black text-white">Earnings</h2>
                    <p className="text-gray-400 text-sm">Track your performance</p>
                </div>
                <div className="flex bg-gray-900/80 rounded-xl p-1 border border-white/5">
                    {(["today", "week", "month"] as const).map((period) => (
                        <button
                            key={period}
                            onClick={() => setSelectedPeriod(period)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                                selectedPeriod === period
                                    ? "bg-orange-500 text-white"
                                    : "text-gray-400 hover:text-white"
                            }`}
                        >
                            {period}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Earnings Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-950 rounded-3xl border border-white/10 p-5"
            >
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />

                <div className="relative z-10">
                    {/* Total Earnings */}
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">
                                {selectedPeriod === "today" ? "Today's" : selectedPeriod === "week" ? "This Week's" : "This Month's"} Earnings
                            </p>
                            <motion.div
                                key={selectedPeriod}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-1"
                            >
                                <IndianRupee className="w-8 h-8 text-emerald-400" />
                                <span className="text-5xl font-black text-white">
                                    {selectedPeriod === "today" 
                                        ? stats.today.earnings 
                                        : selectedPeriod === "week" 
                                            ? stats.week.earnings 
                                            : stats.month.earnings}
                                </span>
                            </motion.div>
                        </div>
                        <div className="flex items-center gap-1 bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-bold text-emerald-400">+12%</span>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                        <div className="bg-white/5 rounded-xl p-3 text-center">
                            <p className="text-2xl font-black text-white">
                                {selectedPeriod === "today" ? stats.today.deliveries : selectedPeriod === "week" ? stats.week.deliveries : stats.month.deliveries}
                            </p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Orders</p>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 text-center">
                            <p className="text-2xl font-black text-white">
                                {selectedPeriod === "today" 
                                    ? stats.today.distance.toFixed(0) 
                                    : selectedPeriod === "week" 
                                        ? stats.week.distance.toFixed(0) 
                                        : "-"}
                                <span className="text-sm text-gray-400 ml-0.5">km</span>
                            </p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Distance</p>
                        </div>
                        <div className="bg-white/5 rounded-xl p-3 text-center">
                            <p className="text-2xl font-black text-white">
                                {stats.today.deliveries > 0 
                                    ? Math.round((selectedPeriod === "today" ? stats.today.earnings : selectedPeriod === "week" ? stats.week.earnings : stats.month.earnings) / 
                                      (selectedPeriod === "today" ? stats.today.deliveries : selectedPeriod === "week" ? stats.week.deliveries : stats.month.deliveries))
                                    : 0}
                            </p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Avg/Order</p>
                        </div>
                    </div>

                    {/* Weekly Chart */}
                    <div className="bg-white/5 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Weekly Overview</span>
                            <span className="text-xs text-gray-500">Last 7 days</span>
                        </div>
                        <div className="flex items-end justify-between gap-2 h-24">
                            {weeklyData.map((day, i) => (
                                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(day.earnings / maxEarnings) * 100}%` }}
                                        transition={{ duration: 0.5, delay: i * 0.1 }}
                                        className={`w-full rounded-lg ${
                                            i === weeklyData.length - 1 
                                                ? "bg-gradient-to-t from-orange-500 to-amber-500" 
                                                : "bg-gray-700"
                                        }`}
                                        style={{ minHeight: "8px" }}
                                    />
                                    <span className={`text-[10px] font-bold ${
                                        i === weeklyData.length - 1 ? "text-orange-400" : "text-gray-500"
                                    }`}>
                                        {day.day}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Daily Goal Progress */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-3xl border border-white/10 p-5"
            >
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                            <Target className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white">Daily Goal</h3>
                            <p className="text-xs text-gray-400">₹{dailyGoal} target</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowGoalEditor(!showGoalEditor)}
                        className="text-xs text-orange-400 font-bold"
                    >
                        Edit
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden mb-3">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(todayProgress, 100)}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-full"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </motion.div>
                </div>

                <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-white">{formatPrice(stats.today.earnings)}</span>
                    <span className="text-gray-400">
                        {todayProgress >= 100 
                            ? <span className="text-emerald-400 font-bold flex items-center gap-1"><Sparkles className="w-4 h-4" /> Goal achieved!</span>
                            : `${formatPrice(dailyGoal - stats.today.earnings)} to go`
                        }
                    </span>
                    <span className="font-bold text-gray-500">{formatPrice(dailyGoal)}</span>
                </div>

                {/* Milestones */}
                <div className="flex justify-between mt-4 relative">
                    {[0, 500, 1000, 1500].map((milestone, i) => (
                        <div key={milestone} className="flex flex-col items-center">
                            <div className={`w-3 h-3 rounded-full border-2 ${
                                stats.today.earnings >= milestone 
                                    ? "bg-amber-500 border-amber-400" 
                                    : "bg-gray-800 border-gray-700"
                            }`} />
                            <span className="text-[10px] text-gray-500 mt-1">₹{milestone}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Active Incentives */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Active Incentives</h3>
                    <button className="text-xs text-orange-400 font-bold flex items-center gap-1">
                        View All <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                {incentives.map((incentive, i) => (
                    <motion.div
                        key={incentive.title}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/5 p-4"
                    >
                        {/* Background Glow */}
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${incentive.gradient} opacity-10 rounded-full blur-2xl`} />

                        <div className="relative z-10">
                            <div className="flex items-start gap-3 mb-3">
                                <div className={`w-10 h-10 bg-gradient-to-br ${incentive.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                                    <incentive.icon className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-bold text-white">{incentive.title}</h4>
                                        <span className="text-sm font-black text-emerald-400">{incentive.bonus}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-0.5">{incentive.description}</p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${incentive.progress}%` }}
                                    transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
                                    className={`h-full bg-gradient-to-r ${incentive.gradient} rounded-full`}
                                />
                            </div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-[10px] text-gray-500 font-bold">{incentive.progress}% complete</span>
                                <span className="text-[10px] text-gray-400">{incentive.remaining}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Earnings Breakdown */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/5 p-4"
            >
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Earnings Breakdown</h3>
                
                <div className="space-y-3">
                    {[
                        { label: "Base Fare", amount: Math.round(stats.today.earnings * 0.6), color: "bg-blue-500" },
                        { label: "Distance Bonus", amount: Math.round(stats.today.earnings * 0.2), color: "bg-emerald-500" },
                        { label: "Tips", amount: Math.round(stats.today.earnings * 0.1), color: "bg-purple-500" },
                        { label: "Incentives", amount: Math.round(stats.today.earnings * 0.1), color: "bg-orange-500" }
                    ].map((item, i) => (
                        <div key={item.label} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                                <span className="text-sm text-gray-300">{item.label}</span>
                            </div>
                            <span className="text-sm font-bold text-white">{formatPrice(item.amount)}</span>
                        </div>
                    ))}
                </div>

                <div className="h-px bg-white/10 my-4" />

                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Total</span>
                    <span className="text-lg font-black text-emerald-400">{formatPrice(stats.today.earnings)}</span>
                </div>
            </motion.div>
        </div>
    )
}
