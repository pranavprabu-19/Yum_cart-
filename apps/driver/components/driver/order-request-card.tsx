"use client"

import { useState } from "react"
import { acceptOrder } from "@/app/actions/order-driver"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@yum-cart/lib"
import { Clock, MapPin, TrendingUp, Zap, DollarSign, Navigation, Sparkles, Timer, IndianRupee } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { SwipeButton } from "@/components/driver/swipe-button"
import { FeedbackBanner } from "@yum-cart/ui"

interface OrderRequestCardProps {
    order: {
        id: string
        estimatedEarnings?: number
        deliveryFee: number
        distance?: number
        toRestaurant?: number
        toCustomer?: number
        createdAt?: Date | string
        restaurant?: { name: string; address: string }
        user?: { name: string }
        deliveryAddress?: string | null
        total: number
        status: string
        isPriority?: boolean
    }
}

export interface OrderRequestCardUIProps extends OrderRequestCardProps {
    timeAgo: number
    onAccept: () => void
    loading: boolean
    earningsPerKm: string | number
    estimatedEarnings: number
    distance: number
    toRestaurant: number
    toCustomer: number
}

export function OrderRequestCardUI({
    order,
    timeAgo,
    onAccept,
    loading,
    earningsPerKm,
    estimatedEarnings,
    distance,
    toRestaurant,
    toCustomer
}: OrderRequestCardUIProps) {
    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: -30 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-gray-900 to-gray-950 border border-white/10 shadow-2xl shadow-black/50"
        >
            {/* Premium Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-emerald-500/10 pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

            {/* Animated Header */}
            <motion.div
                className="relative p-5 overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                {/* Animated Background Orbs */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl animate-pulse delay-500" />

                <div className="relative z-10 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{
                                rotate: [0, 10, -10, 0],
                                scale: [1, 1.1, 1]
                            }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
                            className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30"
                        >
                            <Zap className="w-6 h-6 text-white fill-white" />
                        </motion.div>
                        <div>
                            <h3 className="font-black text-xl text-white tracking-tight">New Request</h3>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-400 font-mono">#{order.id.slice(-6)}</span>
                                {order.isPriority && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">
                                        <Sparkles className="w-3 h-3" /> PRIORITY
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <motion.div
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="flex items-center gap-2 bg-white/5 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/10"
                    >
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50" />
                        <Timer className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-bold text-white">{timeAgo}m</span>
                    </motion.div>
                </div>
            </motion.div>

            {/* Premium Stats Cards */}
            <div className="px-5 pb-4">
                <div className="grid grid-cols-2 gap-3">
                    {/* Earnings Card */}
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="relative overflow-hidden bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 p-4 rounded-2xl border border-emerald-500/20 backdrop-blur-sm"
                    >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/10 rounded-full blur-2xl" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                    <IndianRupee className="w-4 h-4 text-emerald-400" />
                                </div>
                                <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400">Earnings</span>
                            </div>
                            <motion.h3
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="font-black text-3xl text-white tracking-tight"
                            >
                                {formatPrice(estimatedEarnings)}
                            </motion.h3>
                            <p className="text-xs text-emerald-400/70 mt-1 font-medium">₹{earningsPerKm}/km rate</p>
                        </div>
                    </motion.div>

                    {/* Distance Card */}
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="relative overflow-hidden bg-gradient-to-br from-blue-500/20 to-indigo-600/10 p-4 rounded-2xl border border-blue-500/20 backdrop-blur-sm"
                    >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-full blur-2xl" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-8 h-8 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                    <Navigation className="w-4 h-4 text-blue-400" />
                                </div>
                                <span className="text-[10px] uppercase tracking-widest font-bold text-blue-400">Distance</span>
                            </div>
                            <h3 className="font-black text-3xl text-white tracking-tight">
                                {distance.toFixed(1)}<span className="text-lg font-bold text-gray-400 ml-1">km</span>
                            </h3>
                            <p className="text-xs text-blue-400/70 mt-1 font-medium">~{Math.round(distance * 3)} min drive</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Route Visualization */}
            <div className="px-5 pb-4">
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/5 space-y-4">
                    {/* Pickup Location */}
                    {order.restaurant && (
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className="flex gap-3 items-start"
                        >
                            <div className="relative">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                                    <MapPin className="w-5 h-5 text-white" />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-400 rounded-full flex items-center justify-center text-[8px] font-bold text-white border-2 border-gray-900">1</div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-white truncate">{order.restaurant.name}</p>
                                <p className="text-gray-400 text-sm truncate">{order.restaurant.address}</p>
                                {toRestaurant > 0 && (
                                    <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-blue-400 bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20">
                                        <Navigation className="w-3 h-3" /> {toRestaurant.toFixed(1)} km away
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Route Line */}
                    <div className="flex items-center gap-3 pl-4">
                        <div className="flex flex-col items-center gap-1">
                            {[...Array(4)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.2 + i * 0.1 }}
                                    className="w-1 h-1 bg-gradient-to-b from-blue-500 to-orange-500 rounded-full"
                                />
                            ))}
                        </div>
                        <div className="flex-1 h-px bg-gradient-to-r from-blue-500/50 via-purple-500/50 to-orange-500/50" />
                        <span className="text-xs font-mono text-gray-500">{distance.toFixed(1)} km</span>
                    </div>

                    {/* Delivery Location */}
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="flex gap-3 items-start"
                    >
                        <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                                <MapPin className="w-5 h-5 text-white" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center text-[8px] font-bold text-white border-2 border-gray-900">2</div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-white">Drop Location</p>
                            <p className="text-gray-400 text-sm truncate">{order.deliveryAddress || "Address not specified"}</p>
                            {toCustomer > 0 && (
                                <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-orange-400 bg-orange-500/10 px-2 py-1 rounded-lg border border-orange-500/20">
                                    <Navigation className="w-3 h-3" /> {toCustomer.toFixed(1)} km from pickup
                                </span>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Order Details Strip */}
            <div className="px-5 pb-4">
                <div className="flex gap-2">
                    <div className="flex-1 bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">Order Value</p>
                        <p className="font-black text-lg text-white">{formatPrice(order.total)}</p>
                    </div>
                    <div className="flex-1 bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">Est. Time</p>
                        <p className="font-black text-lg text-white">{Math.round(distance * 3)} min</p>
                    </div>
                    <div className="flex-1 bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold mb-1">Items</p>
                        <p className="font-black text-lg text-white">-</p>
                    </div>
                </div>
            </div>

            {/* Swipe to Accept */}
            <div className="p-5 pt-0">
                <SwipeButton
                    onSwipe={onAccept}
                    isLoading={loading}
                    label={`Swipe to Accept • ${formatPrice(estimatedEarnings)}`}
                    variant="primary"
                />
            </div>

            {/* Bottom Glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
        </motion.div>
    )
}

export function OrderRequestCard({ order }: OrderRequestCardProps) {
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [timeAgo] = useState(() => {
        if (!order.createdAt) return 0
        const createdAt = typeof order.createdAt === 'string' ? new Date(order.createdAt) : order.createdAt
        const diff = createdAt.getTime()
        return Math.round((new Date().getTime() - diff) / 1000 / 60)
    })

    async function handleAccept() {
        setErrorMessage(null)
        setLoading(true)
        try {
            const result = await acceptOrder(order.id)
            if (result?.error) {
                setErrorMessage(result.error)
                setLoading(false)
                return
            }
        } catch {
            setErrorMessage("Failed to accept order")
            setLoading(false)
        }
    }

    const estimatedEarnings = order.estimatedEarnings || (order.deliveryFee * 0.8)
    const distance = order.distance || 0
    const toRestaurant = order.toRestaurant || 0
    const toCustomer = order.toCustomer || 0
    const earningsPerKm = distance > 0 ? (estimatedEarnings / distance).toFixed(2) : 0

    return (
        <div className="space-y-3">
            {errorMessage && (
                <FeedbackBanner
                    variant="error"
                    message={errorMessage}
                    className="border-red-500/20 bg-red-500/10 text-red-200"
                />
            )}
            <OrderRequestCardUI
                order={order}
                timeAgo={timeAgo}
                onAccept={handleAccept}
                loading={loading}
                earningsPerKm={earningsPerKm}
                estimatedEarnings={estimatedEarnings}
                distance={distance}
                toRestaurant={toRestaurant}
                toCustomer={toCustomer}
            />
        </div>
    )
}

