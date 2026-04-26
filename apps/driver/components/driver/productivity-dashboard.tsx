"use client"

import { motion } from "framer-motion"
import { TrendingUp, Package, MapPin, Star, Wallet, Target, Zap, Clock, Flame, Trophy, ChevronRight, Sparkles, IndianRupee, Timer, Award } from "lucide-react"
import { formatPrice } from "@yum-cart/lib"

interface ProductivityDashboardProps {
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

export function ProductivityDashboard({ stats }: ProductivityDashboardProps) {
    const todayTarget = 1000 // Daily earnings target
    const progressPercentage = Math.min((stats.today.earnings / todayTarget) * 100, 100)
    const deliveryStreak = 5 // Mock streak

    const statCards = [
        {
            icon: IndianRupee,
            label: "Today's Earnings",
            value: formatPrice(stats.today.earnings),
            change: stats.today.earnings > 0 ? "+₹" + Math.round(stats.today.earnings * 0.12) : "Start earning!",
            gradient: "from-emerald-500 to-green-600",
            bgGlow: "bg-emerald-500/20",
            iconBg: "bg-emerald-500/20",
            iconColor: "text-emerald-400"
        },
        {
            icon: Package,
            label: "Deliveries",
            value: stats.today.deliveries,
            change: `Avg: ${stats.today.avgTime > 0 ? Math.round(stats.today.avgTime) : '0'} min`,
            gradient: "from-blue-500 to-cyan-600",
            bgGlow: "bg-blue-500/20",
            iconBg: "bg-blue-500/20",
            iconColor: "text-blue-400"
        },
        {
            icon: Timer,
            label: "Online Time",
            value: "4h 20m",
            change: "Active now",
            gradient: "from-purple-500 to-indigo-600",
            bgGlow: "bg-purple-500/20",
            iconBg: "bg-purple-500/20",
            iconColor: "text-purple-400"
        },
        {
            icon: Star,
            label: "Rating",
            value: stats.rating.toFixed(1),
            change: `${stats.ratingCount} reviews`,
            gradient: "from-amber-500 to-orange-600",
            bgGlow: "bg-amber-500/20",
            iconBg: "bg-amber-500/20",
            iconColor: "text-amber-400"
        }
    ]

    return (
        <div className="space-y-5 p-4">
            {/* Premium Header with Streak */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between"
            >
                <div>
                    <h2 className="text-2xl font-black text-white">Dashboard</h2>
                    <p className="text-gray-400 text-sm">Your performance today</p>
                </div>
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 px-4 py-2 rounded-2xl border border-orange-500/30"
                >
                    <Flame className="w-5 h-5 text-orange-500" />
                    <span className="font-black text-white">{deliveryStreak}</span>
                    <span className="text-xs text-orange-400 font-bold">DAY STREAK</span>
                </motion.div>
            </motion.div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
                {statCards.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                        className="relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl p-4 border border-white/10 group"
                    >
                        {/* Glow Effect */}
                        <div className={`absolute -top-10 -right-10 w-24 h-24 ${stat.bgGlow} rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`} />

                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 ${stat.iconBg} rounded-xl flex items-center justify-center`}>
                                    <stat.icon className={`h-5 w-5 ${stat.iconColor}`} />
                                </div>
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-[10px] font-bold text-gray-500 uppercase tracking-wider"
                                >
                                    {stat.label}
                                </motion.div>
                            </div>
                            <motion.p
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="text-2xl font-black text-white mb-1"
                            >
                                {stat.value}
                            </motion.p>
                            <p className="text-xs text-gray-400 font-medium">{stat.change}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Daily Goal Progress - Premium */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-950 rounded-3xl p-5 border border-white/10"
            >
                {/* Background Effects */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                <Target className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-white">Daily Goal</h3>
                                <p className="text-sm text-gray-400">₹{todayTarget} target</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <motion.p
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="text-2xl font-black text-white"
                            >
                                {formatPrice(stats.today.earnings)}
                            </motion.p>
                            <p className="text-xs text-gray-400">
                                {stats.today.earnings >= todayTarget ? (
                                    <span className="text-emerald-400 font-bold">Goal achieved! 🎉</span>
                                ) : (
                                    <span>{formatPrice(todayTarget - stats.today.earnings)} to go</span>
                                )}
                            </p>
                        </div>
                    </div>

                    {/* Premium Progress Bar */}
                    <div className="relative h-4 bg-gray-800/80 rounded-full overflow-hidden border border-white/5">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 rounded-full"
                        >
                            {/* Shimmer effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shimmer" />
                        </motion.div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-black text-white drop-shadow-lg">
                                {progressPercentage.toFixed(0)}%
                            </span>
                        </div>
                    </div>

                    {/* Milestone Markers */}
                    <div className="flex justify-between mt-2 px-1">
                        {[0, 250, 500, 750, 1000].map((milestone, i) => (
                            <div key={milestone} className="flex flex-col items-center">
                                <div className={`w-1.5 h-1.5 rounded-full ${stats.today.earnings >= milestone ? 'bg-emerald-400' : 'bg-gray-700'}`} />
                                <span className="text-[10px] text-gray-500 mt-1">₹{milestone}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Active Incentive Card - Premium */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="relative overflow-hidden rounded-3xl"
            >
                {/* Animated Gradient Background */}
                <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600"
                    animate={{
                        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"]
                    }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                    style={{ backgroundSize: "200% 200%" }}
                />

                <div className="relative z-10 p-5">
                    {/* Floating Icons */}
                    <div className="absolute top-4 right-4 opacity-20">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                            <Zap className="w-20 h-20" />
                        </motion.div>
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center"
                        >
                            <Zap className="w-5 h-5 text-white fill-white" />
                        </motion.div>
                        <div>
                            <h3 className="font-black text-lg text-white">Active Incentive</h3>
                            <p className="text-white/70 text-xs">Complete to unlock bonus</p>
                        </div>
                    </div>

                    <p className="text-white/90 text-sm mb-4 font-medium">
                        Complete <span className="font-black">5 more orders</span> to earn bonus!
                    </p>

                    {/* Progress */}
                    <div className="mb-4">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-white/70">Progress</span>
                            <span className="font-bold text-white">2/7 Orders</span>
                        </div>
                        <div className="h-3 bg-black/30 rounded-full overflow-hidden backdrop-blur-sm">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "28%" }}
                                transition={{ duration: 1, delay: 0.8 }}
                                className="h-full bg-white rounded-full relative"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer" />
                            </motion.div>
                        </div>
                    </div>

                    <div className="flex justify-between items-end">
                        <div>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-white/60">Bonus Amount</p>
                            <motion.p
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="text-4xl font-black text-white"
                            >
                                ₹250
                            </motion.p>
                        </div>
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/30">
                            <Clock className="w-4 h-4 text-white" />
                            <span className="text-sm font-bold text-white">Expires in 4h</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Period Summary Cards */}
            <div className="grid grid-cols-2 gap-3">
                {/* This Week */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-4 border border-white/10 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
                                <TrendingUp className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">This Week</span>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Earnings</span>
                                <span className="font-bold text-white text-sm">{formatPrice(stats.week.earnings)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Orders</span>
                                <span className="font-bold text-white text-sm">{stats.week.deliveries}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Distance</span>
                                <span className="font-bold text-white text-sm">{stats.week.distance.toFixed(0)} km</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* This Month */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-4 border border-white/10 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full blur-2xl" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                                <Award className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">This Month</span>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Earnings</span>
                                <span className="font-bold text-white text-sm">{formatPrice(stats.month.earnings)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-gray-500">Orders</span>
                                <span className="font-bold text-white text-sm">{stats.month.deliveries}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t border-white/5">
                                <span className="text-xs text-gray-500">Lifetime</span>
                                <span className="font-black text-emerald-400 text-sm">{formatPrice(stats.totalEarnings)}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-3 gap-2"
            >
                {[
                    { icon: Trophy, label: "Leaderboard", color: "from-amber-500 to-orange-600" },
                    { icon: Sparkles, label: "Badges", color: "from-purple-500 to-pink-600" },
                    { icon: TrendingUp, label: "Earnings", color: "from-emerald-500 to-teal-600" }
                ].map((action, i) => (
                    <motion.button
                        key={action.label}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-3 border border-white/10 flex flex-col items-center gap-2 group"
                    >
                        <div className={`w-10 h-10 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow`}>
                            <action.icon className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{action.label}</span>
                    </motion.button>
                ))}
            </motion.div>
        </div>
    )
}