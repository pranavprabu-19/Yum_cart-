"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Zap, MapPin, Clock, IndianRupee, Navigation, Star, Crown,
    ThumbsUp, ThumbsDown, ChevronDown, ChevronUp, AlertTriangle,
    CheckCircle, Sparkles, TrendingUp, Timer, Package, User, MessageSquare
} from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { SwipeButton } from "./swipe-button"

interface OrderDetails {
    id: string
    estimatedEarnings: number
    deliveryFee: number
    distance: number
    toRestaurant: number
    toCustomer: number
    createdAt: Date | string
    restaurant: { name: string; address: string; rating?: number }
    user: { name: string; isPremium?: boolean }
    deliveryAddress: string | null
    total: number
    status: string
    isPriority: boolean
    orderNotes?: string | null
    items?: { name: string; quantity: number }[]
    customerTipEstimate?: number
}

interface SmartOrderCardProps {
    order: OrderDetails
    onAccept: () => void
    onDecline: () => void
    loading: boolean
    recommendation?: "ACCEPT" | "SKIP" | "NEUTRAL"
    recommendationReason?: string
}

export function SmartOrderCard({
    order,
    onAccept,
    onDecline,
    loading,
    recommendation = "NEUTRAL",
    recommendationReason
}: SmartOrderCardProps) {
    const [timeLeft, setTimeLeft] = useState(60) // 60 seconds countdown
    const [showDetails, setShowDetails] = useState(false)
    const [showEarningsBreakdown, setShowEarningsBreakdown] = useState(false)

    const estimatedEarnings = order.estimatedEarnings || (order.deliveryFee * 0.8)
    const distance = order.distance || 0
    const earningsPerKm = distance > 0 ? estimatedEarnings / distance : 0
    const estimatedTime = Math.round(distance * 3) // 3 min per km estimate
    const tipEstimate = order.customerTipEstimate || (order.isPriority ? Math.round(order.total * 0.1) : 0)

    // Countdown timer
    useEffect(() => {
        if (timeLeft <= 0) return
        
        const timer = setInterval(() => {
            setTimeLeft(prev => Math.max(0, prev - 1))
        }, 1000)

        return () => clearInterval(timer)
    }, [timeLeft])

    // Auto-decline when timer expires
    useEffect(() => {
        if (timeLeft === 0 && !loading) {
            onDecline()
        }
    }, [timeLeft, loading, onDecline])

    const urgencyLevel = timeLeft > 30 ? "normal" : timeLeft > 15 ? "warning" : "critical"
    const urgencyColors = {
        normal: "from-emerald-500 to-green-600",
        warning: "from-amber-500 to-orange-600",
        critical: "from-red-500 to-rose-600"
    }

    const recommendationStyles = {
        ACCEPT: { bg: "bg-emerald-500/20", border: "border-emerald-500/30", text: "text-emerald-400", icon: ThumbsUp, label: "Recommended" },
        SKIP: { bg: "bg-red-500/20", border: "border-red-500/30", text: "text-red-400", icon: ThumbsDown, label: "Not Ideal" },
        NEUTRAL: { bg: "bg-blue-500/20", border: "border-blue-500/30", text: "text-blue-400", icon: Sparkles, label: "Your Choice" }
    }

    const recStyle = recommendationStyles[recommendation]

    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: -30 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-gray-900 to-gray-950 border border-white/10 shadow-2xl"
        >
            {/* Countdown Timer Bar */}
            <div className="relative h-2 bg-gray-800">
                <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: `${(timeLeft / 60) * 100}%` }}
                    className={`h-full bg-gradient-to-r ${urgencyColors[urgencyLevel]} rounded-full`}
                />
                {urgencyLevel === "critical" && (
                    <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.5, repeat: Infinity }}
                        className="absolute inset-0 bg-red-500/30"
                    />
                )}
            </div>

            {/* Header Section */}
            <div className="p-4 border-b border-white/5">
                <div className="flex items-center justify-between">
                    {/* Timer & Order ID */}
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={urgencyLevel === "critical" ? { scale: [1, 1.1, 1] } : {}}
                            transition={{ duration: 0.5, repeat: Infinity }}
                            className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center bg-gradient-to-br ${urgencyColors[urgencyLevel]} shadow-lg`}
                        >
                            <Timer className="w-4 h-4 text-white mb-0.5" />
                            <span className="text-xl font-black text-white">{timeLeft}</span>
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-white text-lg">New Order</h3>
                                {order.isPriority && (
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">
                                        <Zap className="w-3 h-3 fill-amber-400" /> PRIORITY
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-gray-400 font-mono">#{order.id.slice(-8)}</p>
                        </div>
                    </div>

                    {/* Recommendation Badge */}
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${recStyle.bg} border ${recStyle.border}`}>
                        <recStyle.icon className={`w-4 h-4 ${recStyle.text}`} />
                        <span className={`text-sm font-bold ${recStyle.text}`}>{recStyle.label}</span>
                    </div>
                </div>

                {/* Recommendation Reason */}
                {recommendationReason && (
                    <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-xs text-gray-400 mt-2 bg-white/5 rounded-lg px-3 py-2"
                    >
                        <Sparkles className="w-3 h-3 inline mr-1 text-amber-400" />
                        {recommendationReason}
                    </motion.p>
                )}
            </div>

            {/* Main Stats */}
            <div className="p-4 grid grid-cols-3 gap-3">
                {/* Earnings */}
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setShowEarningsBreakdown(!showEarningsBreakdown)}
                    className="relative overflow-hidden bg-gradient-to-br from-emerald-500/20 to-green-600/10 p-4 rounded-2xl border border-emerald-500/20 cursor-pointer"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <IndianRupee className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400">Earn</span>
                    </div>
                    <motion.p
                        key={estimatedEarnings}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className="text-2xl font-black text-white"
                    >
                        ₹{estimatedEarnings.toFixed(0)}
                    </motion.p>
                    {tipEstimate > 0 && (
                        <p className="text-[10px] text-emerald-400/70 mt-1">+₹{tipEstimate} tip est.</p>
                    )}
                    <ChevronDown className={`w-4 h-4 text-emerald-400/50 absolute bottom-2 right-2 transition-transform ${showEarningsBreakdown ? "rotate-180" : ""}`} />
                </motion.div>

                {/* Distance */}
                <div className="bg-gradient-to-br from-blue-500/20 to-indigo-600/10 p-4 rounded-2xl border border-blue-500/20">
                    <div className="flex items-center gap-2 mb-2">
                        <Navigation className="w-4 h-4 text-blue-400" />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-blue-400">Distance</span>
                    </div>
                    <p className="text-2xl font-black text-white">
                        {distance.toFixed(1)}<span className="text-sm text-gray-400 ml-0.5">km</span>
                    </p>
                    <p className="text-[10px] text-blue-400/70 mt-1">₹{earningsPerKm.toFixed(1)}/km</p>
                </div>

                {/* Time */}
                <div className="bg-gradient-to-br from-purple-500/20 to-pink-600/10 p-4 rounded-2xl border border-purple-500/20">
                    <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-purple-400" />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-purple-400">Time</span>
                    </div>
                    <p className="text-2xl font-black text-white">
                        {estimatedTime}<span className="text-sm text-gray-400 ml-0.5">min</span>
                    </p>
                    <p className="text-[10px] text-purple-400/70 mt-1">Est. delivery</p>
                </div>
            </div>

            {/* Earnings Breakdown */}
            <AnimatePresence>
                {showEarningsBreakdown && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="px-4 pb-4 space-y-2">
                            <div className="bg-white/5 rounded-xl p-3 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Base Fare</span>
                                    <span className="text-white font-bold">₹{(estimatedEarnings * 0.5).toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Distance Bonus</span>
                                    <span className="text-white font-bold">₹{(estimatedEarnings * 0.3).toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Platform Fee</span>
                                    <span className="text-white font-bold">₹{(estimatedEarnings * 0.2).toFixed(0)}</span>
                                </div>
                                {order.isPriority && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-amber-400">Priority Bonus</span>
                                        <span className="text-amber-400 font-bold">+₹25</span>
                                    </div>
                                )}
                                <div className="h-px bg-white/10 my-2" />
                                <div className="flex justify-between">
                                    <span className="text-gray-300 font-bold">Total</span>
                                    <span className="text-emerald-400 font-black">₹{estimatedEarnings.toFixed(0)}</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Route Preview */}
            <div className="px-4 pb-4">
                <div className="bg-white/5 rounded-2xl p-4 space-y-3">
                    {/* Pickup */}
                    <div className="flex gap-3 items-start">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Package className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <p className="font-bold text-white truncate">{order.restaurant.name}</p>
                                {order.restaurant.rating && (
                                    <span className="flex items-center gap-0.5 text-xs text-amber-400">
                                        <Star className="w-3 h-3 fill-amber-400" />
                                        {order.restaurant.rating.toFixed(1)}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-400 truncate">{order.restaurant.address}</p>
                            <span className="text-xs text-blue-400">{order.toRestaurant.toFixed(1)} km away</span>
                        </div>
                    </div>

                    {/* Route Line */}
                    <div className="flex items-center gap-3 pl-4">
                        <div className="flex flex-col items-center gap-1">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="w-1 h-1 bg-gradient-to-b from-blue-500 to-orange-500 rounded-full" />
                            ))}
                        </div>
                        <div className="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-orange-500/50" />
                    </div>

                    {/* Delivery */}
                    <div className="flex gap-3 items-start">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <MapPin className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <p className="font-bold text-white">{order.user.name}</p>
                                {order.user.isPremium && (
                                    <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded-full">
                                        <Crown className="w-3 h-3" /> VIP
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-400 truncate">{order.deliveryAddress || "Address not specified"}</p>
                            <span className="text-xs text-orange-400">{order.toCustomer.toFixed(1)} km from pickup</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order Notes / Special Instructions */}
            {order.orderNotes && (
                <div className="px-4 pb-4">
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-1">
                            <MessageSquare className="w-4 h-4 text-amber-400" />
                            <span className="text-xs font-bold text-amber-400">Customer Note</span>
                        </div>
                        <p className="text-sm text-gray-300">{order.orderNotes}</p>
                    </div>
                </div>
            )}

            {/* Expandable Order Items */}
            <div className="px-4 pb-4">
                <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-full flex items-center justify-between bg-white/5 rounded-xl px-4 py-3"
                >
                    <span className="text-sm font-medium text-gray-400">
                        Order Details ({order.items?.length || 0} items) • {formatPrice(order.total)}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${showDetails ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                    {showDetails && order.items && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mt-2 bg-white/5 rounded-xl p-3 space-y-2">
                                {order.items.map((item, i) => (
                                    <div key={i} className="flex justify-between text-sm">
                                        <span className="text-gray-300">{item.quantity}x {item.name}</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Action Buttons */}
            <div className="p-4 pt-0 space-y-3">
                <SwipeButton
                    onSwipe={onAccept}
                    isLoading={loading}
                    label={`Swipe to Accept • ₹${estimatedEarnings.toFixed(0)}`}
                    variant="premium"
                />

                <button
                    onClick={onDecline}
                    disabled={loading}
                    className="w-full py-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white font-bold rounded-xl border border-white/10 transition-colors disabled:opacity-50"
                >
                    Skip Order
                </button>
            </div>

            {/* Bottom Glow */}
            <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
        </motion.div>
    )
}
