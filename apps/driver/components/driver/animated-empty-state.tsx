"use client"

import { motion } from "framer-motion"
import { Radar, Wifi, Radio } from "lucide-react"

export function AnimatedEmptyState() {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative flex flex-col items-center justify-center text-center"
        >
            {/* Premium Radar Animation */}
            <div className="relative w-24 h-24">
                {/* Center Icon */}
                <motion.div
                    animate={{
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute inset-0 flex items-center justify-center z-20"
                >
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/50">
                        <Radar className="w-7 h-7 text-white" />
                    </div>
                </motion.div>

                {/* Scanning Beam */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear"
                    }}
                    className="absolute inset-0 z-10"
                >
                    <div className="absolute top-1/2 left-1/2 w-12 h-1 bg-gradient-to-r from-orange-500 to-transparent origin-left" style={{ transform: "translateY(-50%)" }} />
                </motion.div>

                {/* Pulsing Rings */}
                {[0, 1, 2, 3].map((i) => (
                    <motion.div
                        key={i}
                        animate={{
                            scale: [0.5, 1.5, 2],
                            opacity: [0.6, 0.2, 0],
                        }}
                        transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            delay: i * 0.5,
                            ease: "easeOut"
                        }}
                        className="absolute inset-0 border-2 border-orange-500/40 rounded-full"
                    />
                ))}
                
                {/* Glow Effect */}
                <motion.div
                    animate={{
                        opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute inset-0 bg-orange-500/20 rounded-full blur-xl"
                />
            </div>
        </motion.div>
    )
}
