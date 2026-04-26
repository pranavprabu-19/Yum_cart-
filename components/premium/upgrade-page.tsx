"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import {
    Crown, Gift, Users, BarChart3, Star, Truck, Percent,
    ChevronRight, Sparkles, Shield, Clock, Zap, Heart,
    Check, X, Lock, ArrowRight
} from "lucide-react"

const plans = [
    {
        id: "monthly",
        name: "Monthly",
        price: 99,
        period: "/month",
        features: [
            "Free delivery on orders above ₹100",
            "Priority delivery (30% faster)",
            "No surge pricing",
            "3x loyalty points",
            "Priority support"
        ],
        popular: false
    },
    {
        id: "yearly",
        name: "Yearly",
        price: 799,
        period: "/year",
        originalPrice: 1188,
        savings: "Save ₹389",
        features: [
            "Everything in Monthly",
            "Free delivery on ALL orders",
            "Family Plan (up to 5 members)",
            "Exclusive restaurant access",
            "Early access to new features",
            "Birthday rewards"
        ],
        popular: true
    }
]

const lockedFeatures = [
    {
        title: "Rewards Marketplace",
        description: "Redeem points for exclusive rewards",
        icon: Gift,
        gradient: "from-pink-500 to-rose-600"
    },
    {
        title: "Spending Analytics",
        description: "Track your food journey & savings",
        icon: BarChart3,
        gradient: "from-blue-500 to-indigo-600"
    },
    {
        title: "Family Plan",
        description: "Share benefits with 5 family members",
        icon: Users,
        gradient: "from-purple-500 to-violet-600"
    },
    {
        title: "Exclusive Restaurants",
        description: "VIP access to premium dining",
        icon: Star,
        gradient: "from-amber-500 to-orange-600"
    }
]

const benefits = [
    { icon: Truck, label: "Free Delivery", value: "Unlimited" },
    { icon: Zap, label: "Faster Delivery", value: "30% faster" },
    { icon: Percent, label: "Surge Pricing", value: "Never" },
    { icon: Sparkles, label: "Loyalty Points", value: "3x earnings" },
    { icon: Shield, label: "Support", value: "Priority 24/7" },
    { icon: Heart, label: "Exclusive Deals", value: "Members only" }
]

export function UpgradePage() {
    const [selectedPlan, setSelectedPlan] = useState("yearly")

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
            {/* Hero */}
            <div className="relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute inset-0">
                    <div className="absolute top-20 left-1/4 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl" />
                    <div className="absolute top-40 right-1/4 w-72 h-72 bg-orange-500/20 rounded-full blur-3xl" />
                </div>

                <div className="relative z-10 px-6 py-16 max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-amber-500/40"
                    >
                        <Crown className="w-10 h-10 text-white" />
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-black text-white mb-4"
                    >
                        Upgrade to Premium
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-gray-400 max-w-xl mx-auto"
                    >
                        Unlock exclusive benefits, save on every order, and enjoy a premium food delivery experience.
                    </motion.p>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="px-6 -mt-4">
                <div className="max-w-4xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-6">
                        {plans.map((plan, i) => (
                            <motion.div
                                key={plan.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                onClick={() => setSelectedPlan(plan.id)}
                                className={`relative overflow-hidden rounded-3xl cursor-pointer transition-all ${
                                    selectedPlan === plan.id
                                        ? "ring-2 ring-amber-500 shadow-xl shadow-amber-500/20"
                                        : "ring-1 ring-white/10"
                                } ${plan.popular ? "bg-gradient-to-br from-amber-500/10 to-orange-500/10" : "bg-gray-900/80"}`}
                            >
                                {/* Popular Badge */}
                                {plan.popular && (
                                    <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl">
                                        BEST VALUE
                                    </div>
                                )}

                                <div className="p-6">
                                    {/* Plan Header */}
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                            selectedPlan === plan.id
                                                ? "border-amber-500 bg-amber-500"
                                                : "border-gray-600"
                                        }`}>
                                            {selectedPlan === plan.id && <Check className="w-4 h-4 text-white" />}
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div className="mb-6">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-4xl font-black text-white">₹{plan.price}</span>
                                            <span className="text-gray-400">{plan.period}</span>
                                        </div>
                                        {plan.originalPrice && (
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-sm text-gray-500 line-through">₹{plan.originalPrice}/year</span>
                                                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                                                    {plan.savings}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Features */}
                                    <ul className="space-y-3">
                                        {plan.features.map((feature, j) => (
                                            <li key={j} className="flex items-start gap-2 text-sm">
                                                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                                <span className="text-gray-300">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Subscribe Button */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="mt-8 text-center"
                    >
                        <button className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-lg rounded-2xl shadow-xl shadow-amber-500/30 hover:shadow-2xl hover:scale-105 transition-all">
                            <Crown className="w-5 h-5" />
                            Subscribe to {selectedPlan === "yearly" ? "Yearly" : "Monthly"} Plan
                            <ArrowRight className="w-5 h-5" />
                        </button>
                        <p className="text-xs text-gray-500 mt-3">Cancel anytime. No hidden fees.</p>
                    </motion.div>
                </div>
            </div>

            {/* Locked Features Preview */}
            <div className="px-6 py-12">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-xl font-bold text-white mb-6 text-center flex items-center justify-center gap-2">
                        <Lock className="w-5 h-5 text-gray-400" />
                        Unlock Premium Features
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        {lockedFeatures.map((feature, i) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 + i * 0.1 }}
                                className="relative overflow-hidden bg-gray-900/60 backdrop-blur-sm rounded-2xl border border-white/10 p-5"
                            >
                                {/* Lock Overlay */}
                                <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                                    <div className="text-center">
                                        <Lock className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                                        <span className="text-xs font-bold text-gray-400">Premium Only</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 opacity-50">
                                    <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center shrink-0`}>
                                        <feature.icon className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white mb-1">{feature.title}</h3>
                                        <p className="text-sm text-gray-400">{feature.description}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Benefits Comparison */}
            <div className="px-6 pb-12">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gray-900/80 rounded-2xl border border-white/10 overflow-hidden">
                        <div className="p-6 border-b border-white/10">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-amber-400" />
                                What You Get
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 divide-x divide-y divide-white/5">
                            {benefits.map((benefit, i) => (
                                <motion.div
                                    key={benefit.label}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.8 + i * 0.05 }}
                                    className="p-5 text-center"
                                >
                                    <benefit.icon className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                                    <p className="font-bold text-white mb-1">{benefit.value}</p>
                                    <p className="text-xs text-gray-400">{benefit.label}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Back Link */}
            <div className="px-6 pb-12 text-center">
                <Link href="/profile" className="text-sm text-gray-400 hover:text-white transition-colors">
                    ← Back to Profile
                </Link>
            </div>
        </div>
    )
}
