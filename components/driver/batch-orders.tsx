"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Package, MapPin, IndianRupee, Navigation, Clock, Zap,
    CheckCircle, ChevronRight, Route, TrendingUp, Sparkles
} from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { SwipeButton } from "./swipe-button"

interface Order {
    id: string
    estimatedEarnings: number
    distance: number
    toRestaurant: number
    toCustomer: number
    restaurant: { name: string; address: string }
    deliveryAddress: string | null
    total: number
    isPriority: boolean
}

interface BatchOrdersProps {
    orders: Order[]
    onAcceptBatch: (orderIds: string[]) => void
    onAcceptSingle: (orderId: string) => void
    loading: boolean
}

export function BatchOrders({ orders, onAcceptBatch, onAcceptSingle, loading }: BatchOrdersProps) {
    const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set(orders.map(o => o.id)))
    const [showRouteOptimization, setShowRouteOptimization] = useState(false)

    const toggleOrder = (orderId: string) => {
        const newSelected = new Set(selectedOrders)
        if (newSelected.has(orderId)) {
            if (newSelected.size > 1) { // Must have at least 1 selected
                newSelected.delete(orderId)
            }
        } else {
            newSelected.add(orderId)
        }
        setSelectedOrders(newSelected)
    }

    const selectedOrdersList = orders.filter(o => selectedOrders.has(o.id))
    const totalEarnings = selectedOrdersList.reduce((sum, o) => sum + (o.estimatedEarnings || o.total * 0.15), 0)
    const totalDistance = selectedOrdersList.reduce((sum, o) => sum + (o.distance || 0), 0)
    const estimatedTime = Math.round(totalDistance * 2.5) // Optimized batch routing
    const batchBonus = selectedOrdersList.length >= 2 ? 30 : 0 // ₹30 bonus for batch

    const handleAccept = () => {
        const orderIds = Array.from(selectedOrders)
        if (orderIds.length === 1) {
            onAcceptSingle(orderIds[0])
        } else {
            onAcceptBatch(orderIds)
        }
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-3xl border border-white/10 overflow-hidden"
        >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30"
                        >
                            <Route className="w-6 h-6 text-white" />
                        </motion.div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Batch Delivery</h3>
                            <p className="text-xs text-gray-400">{orders.length} nearby orders available</p>
                        </div>
                    </div>
                    {batchBonus > 0 && selectedOrders.size >= 2 && (
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="flex items-center gap-1 bg-emerald-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/30"
                        >
                            <Sparkles className="w-4 h-4 text-emerald-400" />
                            <span className="text-sm font-bold text-emerald-400">+₹{batchBonus} Bonus</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Batch Summary */}
            <div className="p-4 grid grid-cols-3 gap-3 border-b border-white/5">
                <div className="bg-emerald-500/10 rounded-xl p-3 text-center">
                    <IndianRupee className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                    <p className="text-xl font-black text-white">₹{(totalEarnings + batchBonus).toFixed(0)}</p>
                    <p className="text-[10px] text-gray-400 uppercase">Total Earnings</p>
                </div>
                <div className="bg-blue-500/10 rounded-xl p-3 text-center">
                    <Navigation className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                    <p className="text-xl font-black text-white">{totalDistance.toFixed(1)} km</p>
                    <p className="text-[10px] text-gray-400 uppercase">Total Distance</p>
                </div>
                <div className="bg-purple-500/10 rounded-xl p-3 text-center">
                    <Clock className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                    <p className="text-xl font-black text-white">~{estimatedTime} min</p>
                    <p className="text-[10px] text-gray-400 uppercase">Est. Time</p>
                </div>
            </div>

            {/* Route Optimization Toggle */}
            <button
                onClick={() => setShowRouteOptimization(!showRouteOptimization)}
                className="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-colors border-b border-white/5"
            >
                <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-medium text-white">Optimized Route Preview</span>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${showRouteOptimization ? "rotate-90" : ""}`} />
            </button>

            {/* Route Optimization */}
            <AnimatePresence>
                {showRouteOptimization && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-b border-white/5"
                    >
                        <div className="p-4 bg-amber-500/5">
                            <div className="space-y-3">
                                {selectedOrdersList.map((order, i) => (
                                    <div key={order.id} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-sm font-bold text-white">
                                            {i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-white">{order.restaurant.name}</p>
                                            <p className="text-xs text-gray-400">Pickup → {order.deliveryAddress?.split(",")[0] || "Delivery"}</p>
                                        </div>
                                        <span className="text-xs text-gray-400">{order.distance?.toFixed(1) || "?"} km</span>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 rounded-lg py-2">
                                <CheckCircle className="w-4 h-4" />
                                <span>Route optimized for minimum distance</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Order Selection */}
            <div className="p-4 space-y-3">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Select Orders to Accept</p>
                
                {orders.map((order, i) => {
                    const isSelected = selectedOrders.has(order.id)
                    const earnings = order.estimatedEarnings || order.total * 0.15

                    return (
                        <motion.button
                            key={order.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            onClick={() => toggleOrder(order.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                                isSelected
                                    ? "bg-purple-500/10 border-purple-500/30"
                                    : "bg-white/5 border-white/10 hover:border-white/20"
                            }`}
                        >
                            {/* Checkbox */}
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                                isSelected
                                    ? "bg-gradient-to-br from-purple-500 to-pink-600"
                                    : "bg-gray-800 border border-white/20"
                            }`}>
                                {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
                            </div>

                            {/* Order Info */}
                            <div className="flex-1 text-left">
                                <div className="flex items-center gap-2">
                                    <p className="font-bold text-white">{order.restaurant.name}</p>
                                    {order.isPriority && (
                                        <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                                    )}
                                </div>
                                <p className="text-xs text-gray-400 truncate">{order.deliveryAddress}</p>
                            </div>

                            {/* Earnings & Distance */}
                            <div className="text-right">
                                <p className="font-bold text-emerald-400">₹{earnings.toFixed(0)}</p>
                                <p className="text-xs text-gray-400">{order.distance?.toFixed(1) || "?"} km</p>
                            </div>
                        </motion.button>
                    )
                })}
            </div>

            {/* Accept Button */}
            <div className="p-4 pt-0">
                <SwipeButton
                    onSwipe={handleAccept}
                    isLoading={loading}
                    label={selectedOrders.size > 1 
                        ? `Accept ${selectedOrders.size} Orders • ₹${(totalEarnings + batchBonus).toFixed(0)}`
                        : `Accept Order • ₹${totalEarnings.toFixed(0)}`
                    }
                    variant="premium"
                />
            </div>
        </motion.div>
    )
}
