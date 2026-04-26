"use client"

import { useState, useEffect } from "react"
import { motion, useMotionValue, useTransform, PanInfo, AnimatePresence } from "framer-motion"
import { ChevronRight, Check, Sparkles } from "lucide-react"

interface SwipeButtonProps {
    onSwipe: () => void
    label?: string
    variant?: "success" | "primary" | "premium"
    isLoading?: boolean
}

export function SwipeButton({ onSwipe, label = "Swipe to Confirm", variant = "primary", isLoading }: SwipeButtonProps) {
    const x = useMotionValue(0)
    const [swiped, setSwiped] = useState(false)

    // Transform x to various values
    // Using useTransform prevents state updates on every frame (performance) and potential NaN issues
    const progress = useTransform(x, [0, 200], [0, 1], { clamp: true })
    const opacity = useTransform(x, [0, 100], [1, 0])
    // const scale = useTransform(x, [0, 200], [1, 1.1]) // Unused variable
    // const thumbGlow = useTransform(x, [0, 200], [0, 1]) // Unused variable

    // Create boxShadow motion value to handle interpolation correctly
    const boxShadow = useTransform(progress, (p) => {
        const blur = p * 20
        const color = variant === 'premium' ? 'rgba(249, 115, 22, 0.5)' : 'rgba(255,255,255,0.2)'
        return `0 4px 20px rgba(0,0,0,0.3), 0 0 ${blur}px ${color}`
    })

    // Dynamic styles based on variant
    const bgStyles = {
        primary: "bg-gradient-to-r from-gray-900 to-gray-800",
        success: "bg-gradient-to-r from-green-600 to-emerald-600",
        premium: "bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900"
    }

    const sliderStyles = {
        primary: "bg-gradient-to-br from-white to-gray-100 text-gray-900",
        success: "bg-gradient-to-br from-white to-green-50 text-green-600",
        premium: "bg-gradient-to-br from-orange-500 to-red-600 text-white"
    }

    const glowColors = {
        primary: "shadow-white/20",
        success: "shadow-green-500/30",
        premium: "shadow-orange-500/50"
    }

    const handleDragEnd = (_: any, info: PanInfo) => {
        if (info.offset.x > 200) {
            setSwiped(true)
            onSwipe()
        }
    }

    return (
        <motion.div
            className={`relative h-16 rounded-2xl overflow-hidden ${swiped ? "bg-gradient-to-r from-green-500 to-emerald-500" : bgStyles[variant]} transition-all duration-500 border border-white/10`}
            style={{
                boxShadow: swiped
                    ? "0 0 30px rgba(16, 185, 129, 0.5), inset 0 1px 1px rgba(255,255,255,0.1)"
                    : "0 8px 30px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,0.05)"
            }}
        >
            {/* Animated Background Gradient on Progress */}
            <motion.div
                className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-red-500/20 to-pink-500/20"
                style={{ opacity: progress, scaleX: progress }}
                initial={{ originX: 0 }}
            />

            {/* Top Highlight */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            {/* Background Text */}
            <motion.div
                style={{ opacity }}
                className="absolute inset-0 flex items-center justify-center text-white font-bold text-base tracking-wide z-0 pointer-events-none"
            >
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <motion.span
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2"
                        >
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Processing...
                        </motion.span>
                    ) : swiped ? (
                        <motion.span
                            key="confirmed"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-2 text-white font-black"
                        >
                            <Sparkles className="w-5 h-5" />
                            Confirmed!
                        </motion.span>
                    ) : (
                        <motion.span
                            key="label"
                            className="flex items-center gap-3 text-white/80"
                        >
                            <span className="ml-16">{label}</span>
                            <motion.div
                                animate={{ x: [0, 8, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </motion.div>
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Swipeable Thumb */}
            <div className="absolute top-1.5 bottom-1.5 left-1.5 right-1.5 z-10 pointer-events-none">
                <motion.div
                    drag={!swiped && !isLoading ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.05}
                    onDragEnd={handleDragEnd}
                    animate={{ x: swiped ? "calc(100% - 3.25rem)" : 0 }}
                    className={`h-full aspect-square rounded-xl flex items-center justify-center cursor-grab active:cursor-grabbing pointer-events-auto ${sliderStyles[variant]} relative overflow-hidden`}
                    style={{
                        x,
                        boxShadow
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    {/* Inner Glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-xl" />

                    {swiped || isLoading ? (
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className="relative z-10"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Check className="w-7 h-7 stroke-[3] text-white drop-shadow-lg" />
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            className="relative z-10"
                            animate={{ x: [0, 4, 0] }}
                            transition={{ duration: 1, repeat: Infinity }}
                        >
                            <ChevronRight className={`w-7 h-7 stroke-[2.5] ${variant === 'premium' ? 'text-white' : ''}`} />
                        </motion.div>
                    )}

                    {/* Pulse Ring on Premium */}
                    {variant === 'premium' && !swiped && !isLoading && (
                        <motion.div
                            className="absolute inset-0 rounded-xl border-2 border-orange-400/50"
                            animate={{ scale: [1, 1.2], opacity: [0.5, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                    )}
                </motion.div>
            </div>

            {/* Advanced Shimmer Effect */}
            {!swiped && !isLoading && (
                <>
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <motion.div
                            className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                            animate={{ x: ["-100%", "400%"] }}
                            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1 }}
                        />
                    </div>
                </>
            )}

            {/* Success Particles */}
            <AnimatePresence>
                {swiped && (
                    <>
                        {[...Array(8)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-2 h-2 bg-white rounded-full"
                                initial={{
                                    x: "50%",
                                    y: "50%",
                                    scale: 0
                                }}
                                animate={{
                                    x: `${50 + (Math.random() - 0.5) * 100}%`,
                                    y: `${50 + (Math.random() - 0.5) * 100}%`,
                                    scale: [0, 1, 0],
                                    opacity: [1, 1, 0]
                                }}
                                transition={{ duration: 0.6, delay: i * 0.05 }}
                            />
                        ))}
                    </>
                )}
            </AnimatePresence>

            {/* Bottom Highlight */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </motion.div>
    )
}
