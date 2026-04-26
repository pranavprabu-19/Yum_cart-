"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import {
    Crown, Gift, Users, BarChart3, Star, Truck, Percent,
    ChevronRight, Sparkles, Shield, Clock, Zap, Heart,
    TrendingUp, Calendar, CheckCircle
} from "lucide-react"
import { formatPrice } from "@/lib/utils"

interface PremiumStats {
    totalSavings: number
    freeDeliveries: number
    pointsBalance: number
    familyMembers: number
    subscriptionEnd: Date | null
    plan: string | null
}

interface PremiumHubProps {
    stats: PremiumStats | null
    subscription: any
    user: any
}

const premiumFeatures = [
    {
        title: "Rewards Marketplace",
        description: "Redeem points for exclusive rewards",
        icon: Gift,
        href: "/premium/rewards",
        gradient: "from-pink-500 to-rose-600",
        glow: "shadow-pink-500/30",
        stat: "points"
    },
    {
        title: "Spending Analytics",
        description: "Track your food journey",
        icon: BarChart3,
        href: "/premium/analytics",
        gradient: "from-blue-500 to-indigo-600",
        glow: "shadow-blue-500/30",
        stat: "analytics"
    },
    {
        title: "Family Plan",
        description: "Share benefits with family",
        icon: Users,
        href: "/premium/family",
        gradient: "from-purple-500 to-violet-600",
        glow: "shadow-purple-500/30",
        stat: "family"
    },
    {
        title: "Exclusive Restaurants",
        description: "VIP access to premium dining",
        icon: Star,
        href: "/premium/exclusive",
        gradient: "from-amber-500 to-orange-600",
        glow: "shadow-amber-500/30",
        stat: "exclusive"
    }
]

const benefits = [
    { icon: Truck, label: "Free Delivery", desc: "On orders above ₹100" },
    { icon: Zap, label: "Priority Delivery", desc: "30% faster delivery" },
    { icon: Percent, label: "No Surge", desc: "Never pay surge pricing" },
    { icon: Sparkles, label: "3x Points", desc: "Earn triple loyalty points" },
    { icon: Shield, label: "Priority Support", desc: "24/7 dedicated support" },
    { icon: Heart, label: "Exclusive Deals", desc: "Members-only discounts" }
]

export function PremiumHub({ stats, subscription, user }: PremiumHubProps) {
    const daysRemaining = subscription?.endDate 
        ? Math.ceil((new Date(subscription.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        : 0

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
            {/* Hero Header */}
            <div className="relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
                </div>

                <div className="relative z-10 px-6 py-12 max-w-6xl mx-auto">
                    {/* Crown Badge */}
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-500/40"
                    >
                        <Crown className="w-10 h-10 text-white" />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-center"
                    >
                        <h1 className="text-4xl font-black text-white mb-2">
                            Welcome to Premium
                        </h1>
                        <p className="text-gray-400 mb-6">
                            {user?.name ? `Hello, ${user.name}!` : "Exclusive benefits just for you"}
                        </p>

                        {/* Subscription Status */}
                        <div className="inline-flex items-center gap-3 bg-emerald-500/20 backdrop-blur-sm px-5 py-2.5 rounded-full border border-emerald-500/30">
                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                            <span className="text-emerald-400 font-bold">
                                {subscription?.plan === "YEARLY" ? "Yearly" : "Monthly"} Plan Active
                            </span>
                            <span className="text-emerald-400/70 text-sm">
                                • {daysRemaining} days remaining
                            </span>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="px-6 -mt-2">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4"
                    >
                        {[
                            { label: "Total Saved", value: formatPrice(stats?.totalSavings || 0), icon: TrendingUp, color: "emerald" },
                            { label: "Free Deliveries", value: stats?.freeDeliveries?.toString() || "0", icon: Truck, color: "blue" },
                            { label: "Points Balance", value: stats?.pointsBalance?.toLocaleString() || "0", icon: Sparkles, color: "amber" },
                            { label: "Family Members", value: stats?.familyMembers?.toString() || "0", icon: Users, color: "purple" }
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 + i * 0.1 }}
                                className={`relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-4`}
                            >
                                <div className={`absolute -top-8 -right-8 w-20 h-20 bg-${stat.color}-500/20 rounded-full blur-2xl`} />
                                <stat.icon className={`w-6 h-6 text-${stat.color}-400 mb-2`} />
                                <p className="text-2xl font-black text-white">{stat.value}</p>
                                <p className="text-xs text-gray-400">{stat.label}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Premium Features Grid */}
            <div className="px-6 py-8">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-400" />
                        Premium Features
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        {premiumFeatures.map((feature, i) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                            >
                                <Link href={feature.href}>
                                    <div className="group relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-5 hover:border-white/20 transition-all cursor-pointer">
                                        {/* Hover Glow */}
                                        <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
                                        
                                        <div className="relative z-10 flex items-start gap-4">
                                            <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg ${feature.glow} shrink-0`}>
                                                <feature.icon className="w-7 h-7 text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-white text-lg mb-1">{feature.title}</h3>
                                                <p className="text-sm text-gray-400">{feature.description}</p>
                                            </div>
                                            <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0 mt-2" />
                                        </div>

                                        {/* Quick Stat */}
                                        {feature.stat === "points" && stats?.pointsBalance && (
                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                <span className="text-sm text-gray-400">Balance: </span>
                                                <span className="text-sm font-bold text-amber-400">{stats.pointsBalance.toLocaleString()} points</span>
                                            </div>
                                        )}
                                        {feature.stat === "family" && stats?.familyMembers !== undefined && (
                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                <span className="text-sm text-gray-400">Members: </span>
                                                <span className="text-sm font-bold text-purple-400">{stats.familyMembers} active</span>
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Benefits Grid */}
            <div className="px-6 pb-8">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20 p-6">
                        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Crown className="w-5 h-5 text-amber-400" />
                            Your Premium Benefits
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {benefits.map((benefit, i) => (
                                <motion.div
                                    key={benefit.label}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.7 + i * 0.05 }}
                                    className="flex items-center gap-3 bg-white/5 rounded-xl p-3"
                                >
                                    <benefit.icon className="w-5 h-5 text-amber-400 shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-white">{benefit.label}</p>
                                        <p className="text-[10px] text-gray-400">{benefit.desc}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="px-6 pb-12">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-wrap gap-3 justify-center">
                        <Link
                            href="/premium/rewards"
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold rounded-xl shadow-lg shadow-pink-500/30 hover:shadow-xl transition-shadow"
                        >
                            <Gift className="w-4 h-4" />
                            Redeem Rewards
                        </Link>
                        <Link
                            href="/premium/analytics"
                            className="flex items-center gap-2 px-5 py-2.5 bg-white/10 text-white font-bold rounded-xl border border-white/20 hover:bg-white/20 transition-colors"
                        >
                            <BarChart3 className="w-4 h-4" />
                            View Analytics
                        </Link>
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-5 py-2.5 bg-white/10 text-white font-bold rounded-xl border border-white/20 hover:bg-white/20 transition-colors"
                        >
                            <Sparkles className="w-4 h-4" />
                            Start Ordering
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
