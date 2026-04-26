"use client"

import { motion } from "framer-motion"
import { formatPrice } from "@/lib/utils"
import { IndianRupee, Package, Star, TrendingUp, Sparkles } from "lucide-react"

interface DriverHeaderStatsProps {
    totalEarnings: number
    totalDeliveries: number
    rating: number
}

export function DriverHeaderStats({ totalEarnings, totalDeliveries, rating }: DriverHeaderStatsProps) {
    const stats = [
        {
            icon: IndianRupee,
            label: "Total Earned",
            value: formatPrice(totalEarnings),
            gradient: "from-emerald-500 to-green-600",
            glow: "shadow-emerald-500/30",
            bgGlow: "bg-emerald-500/20"
        },
        {
            icon: Package,
            label: "Deliveries",
            value: totalDeliveries.toString(),
            gradient: "from-blue-500 to-indigo-600",
            glow: "shadow-blue-500/30",
            bgGlow: "bg-blue-500/20"
        },
        {
            icon: Star,
            label: "Rating",
            value: rating.toFixed(1),
            gradient: "from-amber-500 to-orange-600",
            glow: "shadow-amber-500/30",
            bgGlow: "bg-amber-500/20",
            showStars: true
        }
    ]

    return (
        <div className="grid grid-cols-3 gap-3 px-4 py-2">
            {stats.map((stat, index) => (
                <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: index * 0.1, type: "spring", stiffness: 200 }}
                    whileHover={{ scale: 1.03, y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-3 cursor-pointer group"
                >
                    {/* Background Glow */}
                    <div className={`absolute -top-10 -right-10 w-24 h-24 ${stat.bgGlow} rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`} />
                    
                    {/* Top Highlight */}
                    <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                    <div className="relative z-10">
                        {/* Icon */}
                        <motion.div 
                            whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                            className={`w-10 h-10 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg ${stat.glow} mb-2`}
                        >
                            <stat.icon className="w-5 h-5 text-white" />
                        </motion.div>

                        {/* Label */}
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            {stat.label}
                        </p>

                        {/* Value */}
                        <div className="flex items-center gap-1.5">
                            <motion.span 
                                className="text-xl font-black text-white"
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
                            >
                                {stat.value}
                            </motion.span>
                            
                            {/* Star Rating Display */}
                            {stat.showStars && (
                                <div className="flex gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <motion.div
                                            key={star}
                                            initial={{ opacity: 0, scale: 0 }}
                                            animate={{ 
                                                opacity: star <= Math.round(rating) ? 1 : 0.2, 
                                                scale: 1 
                                            }}
                                            transition={{ delay: 0.5 + star * 0.08 }}
                                        >
                                            <Star 
                                                className={`w-3 h-3 ${
                                                    star <= Math.round(rating) 
                                                        ? "text-amber-400 fill-amber-400" 
                                                        : "text-gray-600"
                                                }`} 
                                            />
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Trend Indicator for Earnings */}
                        {index === 0 && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex items-center gap-1 mt-1"
                            >
                                <TrendingUp className="w-3 h-3 text-emerald-400" />
                                <span className="text-[10px] text-emerald-400 font-bold">+12%</span>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            ))}
        </div>
    )
}
