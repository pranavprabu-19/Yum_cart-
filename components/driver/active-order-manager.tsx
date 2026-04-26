"use client"

import { useState } from "react"
import { BottomSheet } from "./bottom-sheet"
import { DeliveryFlow } from "./delivery-flow"
import { ChevronUp, ChevronDown, Map, Navigation, Clock, IndianRupee, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { formatPrice } from "@/lib/utils"

export function ActiveOrderManager({ activeOrder }: { activeOrder: any }) {
    const [isExpanded, setIsExpanded] = useState(false)
    const isPickup = activeOrder.status === "ACCEPTED" || activeOrder.status === "PREPARING"
    const earnings = activeOrder.driverEarnings || (activeOrder.deliveryFee * 0.8)

    return (
        <div className="pointer-events-auto pb-safe-area">
            <AnimatePresence>
                {/* Minimized State - Premium Floating Card */}
                {!isExpanded && (
                    <motion.div
                        initial={{ y: 100, opacity: 0, scale: 0.9 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 100, opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="p-4"
                    >
                        <motion.button
                            onClick={() => setIsExpanded(true)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-950 rounded-3xl shadow-2xl border border-white/10"
                        >
                            {/* Animated Gradient Border */}
                            <div className="absolute inset-0 rounded-3xl p-[1px] overflow-hidden pointer-events-none">
                                <motion.div 
                                    className={`absolute inset-0 ${isPickup ? "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" : "bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500"} opacity-50`}
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                                    style={{ transformOrigin: "center" }}
                                />
                            </div>

                            {/* Content */}
                            <div className="relative p-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    {/* Animated Icon */}
                                    <motion.div 
                                        animate={{ 
                                            scale: [1, 1.1, 1],
                                            rotate: [0, 5, -5, 0]
                                        }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                                            isPickup 
                                                ? "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/40" 
                                                : "bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/40"
                                        }`}
                                    >
                                        {isPickup ? (
                                            <Navigation className="w-6 h-6 text-white" />
                                        ) : (
                                            <Map className="w-6 h-6 text-white" />
                                        )}
                                    </motion.div>

                                    <div className="text-left">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-black text-lg text-white">
                                                {isPickup ? "Head to Pickup" : "Deliver Now"}
                                            </h3>
                                            <motion.span
                                                animate={{ opacity: [1, 0.5, 1] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    isPickup 
                                                        ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" 
                                                        : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                                }`}
                                            >
                                                ACTIVE
                                            </motion.span>
                                        </div>
                                        <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-2">
                                            <span className="font-mono text-xs text-gray-500">#{activeOrder.id.slice(-6)}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1">
                                                <IndianRupee className="w-3 h-3" />
                                                <span className="font-bold text-emerald-400">{earnings.toFixed(0)}</span>
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Expand Indicator */}
                                <motion.div
                                    animate={{ y: [0, -4, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                    className="flex flex-col items-center gap-1"
                                >
                                    <ChevronUp className="w-5 h-5 text-gray-400" />
                                    <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Expand</span>
                                </motion.div>
                            </div>

                            {/* Bottom Progress Indicator */}
                            <div className="h-1 bg-gray-800">
                                <motion.div 
                                    className={`h-full ${isPickup ? "bg-blue-500" : "bg-emerald-500"}`}
                                    initial={{ width: "0%" }}
                                    animate={{ width: isPickup ? "30%" : "70%" }}
                                    transition={{ duration: 0.5 }}
                                />
                            </div>
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Expanded State - Premium Sheet */}
            <BottomSheet
                isOpen={isExpanded}
                onClose={() => setIsExpanded(false)}
                showClose={true}
            >
                <div className="max-h-[85vh] overflow-y-auto bg-gray-950">
                    <DeliveryFlow order={activeOrder} />
                </div>
            </BottomSheet>
        </div>
    )
}
