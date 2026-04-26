"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useState, useEffect } from "react"
import SearchBar from "@/components/search-bar"
import LocationHeader from "@/components/location-header"
import { Sparkles, Zap } from "lucide-react"

export function HeroSection() {
    const prefersReducedMotion = useReducedMotion()
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => {
        setIsMobile(window.innerWidth < 768)
    }, [])

    return (
        <div className="relative h-[450px] sm:h-[500px] md:h-[600px] lg:h-[650px] flex flex-col items-center justify-center text-center px-4 overflow-hidden rounded-b-[30px] sm:rounded-b-[40px] md:rounded-b-[50px] shadow-2xl">
            {/* Enhanced Background - use static on mobile for performance */}
            <div className={`absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=80')] bg-cover bg-center ${isMobile ? '' : 'bg-fixed'}`}>
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
                <div className="absolute inset-0 bg-gradient-to-r from-orange-900/20 via-transparent to-yellow-900/20" />
            </div>

            {/* Animated Background Elements - Simplified on mobile */}
            {!prefersReducedMotion && !isMobile && (
                <div className="absolute inset-0 overflow-hidden hidden md:block">
                    <motion.div
                        className="absolute top-20 left-10 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl"
                        animate={{
                            scale: [1, 1.2, 1],
                            x: [0, 50, 0],
                            y: [0, 30, 0],
                        }}
                        transition={{
                            duration: 8,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                    <motion.div
                        className="absolute bottom-20 right-10 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl"
                        animate={{
                            scale: [1, 1.3, 1],
                            x: [0, -50, 0],
                            y: [0, -30, 0],
                        }}
                        transition={{
                            duration: 10,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                </div>
            )}

            {/* Content Container */}
            <div className="absolute top-0 left-0 w-full h-full z-20 pointer-events-none">
                <div className="pointer-events-auto">
                    <LocationHeader />
                </div>
            </div>

            <div className="relative z-10 w-full max-w-5xl flex flex-col items-center gap-8">
                <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={prefersReducedMotion ? {} : { duration: 0.6, delay: isMobile ? 0 : 0.2, type: "spring", stiffness: 100 }}
                    className="space-y-6"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 mb-4">
                        <Sparkles className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm font-semibold text-white">Premium Food Delivery Experience</span>
                    </div>
                    
                    <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl xl:text-8xl font-extrabold text-white mb-3 sm:mb-4 drop-shadow-2xl tracking-tight leading-tight px-2">
                        Hungry?{" "}
                        <span className="inline-block bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent animate-shimmer bg-[length:200%_auto]">
                            We&apos;ve got you.
                        </span>
                    </h1>
                    
                    <p className="text-orange-50/90 text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl mb-4 sm:mb-6 font-light max-w-3xl mx-auto leading-relaxed px-4">
                        Experience premium dining delivered straight to your doorstep with{" "}
                        <span className="font-semibold text-white">lightning-fast</span> service
                    </p>
                    
                    <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 sm:gap-3 px-4">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/90 to-orange-600/90 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-full font-semibold text-white shadow-xl border border-white/20 text-xs sm:text-sm"
                        >
                            <Zap className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span>Free Delivery for Premium</span>
                        </motion.div>
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-full font-semibold text-white border border-white/20 text-xs sm:text-sm"
                        >
                            <span>🚀 30% Faster</span>
                        </motion.div>
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-full font-semibold text-white border border-white/20 text-xs sm:text-sm"
                        >
                            <span>⭐ Premium</span>
                        </motion.div>
                    </div>
                </motion.div>

                <motion.div
                    className="w-full max-w-2xl"
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={prefersReducedMotion ? {} : { duration: 0.4, delay: isMobile ? 0 : 0.3 }}
                >
                    <div className="bg-white/15 backdrop-blur-xl p-3 rounded-3xl border border-white/30 shadow-2xl premium-glow gpu-accelerated">
                        <SearchBar />
                    </div>
                </motion.div>
            </div>

            {/* Scroll Indicator - Hide on mobile for performance */}
            {!isMobile && !prefersReducedMotion && (
                <motion.div
                    className="absolute bottom-8 left-1/2 transform -translate-x-1/2 hidden md:block"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                >
                    <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center p-2">
                        <div className="w-1.5 h-1.5 bg-white/70 rounded-full" />
                    </div>
                </motion.div>
            )}
        </div>
    )
}
