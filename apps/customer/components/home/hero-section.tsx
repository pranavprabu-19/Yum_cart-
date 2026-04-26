"use client"

import { motion, useReducedMotion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import SearchBar from "@/components/search-bar"
import LocationHeader from "@/components/location-header"
import { Sparkles, Zap, Star, ArrowRight, Clock } from "lucide-react"

const FEATURED_ITEMS = [
    {
        id: 1,
        title: "Sushi Master",
        description: "Authentic Japanese Omakase",
        image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80",
        rating: 4.9,
        time: "25-35 min"
    },
    {
        id: 2,
        title: "Burger & Co.",
        description: "Juicy Gourmet Burgers",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
        rating: 4.7,
        time: "15-25 min"
    },
    {
        id: 3,
        title: "Pizza Paradiso",
        description: "Wood-fired Italian Pizza",
        image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&q=80",
        rating: 4.8,
        time: "30-45 min"
    }
]

export function HeroSection() {
    const prefersReducedMotion = useReducedMotion()
    const [currentFeature, setCurrentFeature] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentFeature((prev) => (prev + 1) % FEATURED_ITEMS.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="relative h-[550px] sm:h-[600px] md:h-[700px] flex flex-col items-center justify-center text-center px-4 overflow-hidden rounded-b-[30px] sm:rounded-b-[40px] md:rounded-b-[50px] shadow-2xl">
            {/* Dynamic Background */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentFeature}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1 }}
                    className="absolute inset-0 z-0"
                >
                    <div
                        className={`absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] ease-linear scale-110`}
                        style={{ backgroundImage: `url('${FEATURED_ITEMS[currentFeature].image}')` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90 backdrop-blur-[2px]" />
                </motion.div>
            </AnimatePresence>

            {/* Location header pinned at top-center */}
            <div className="absolute top-4 left-1/2 z-20 -translate-x-1/2 pointer-events-auto">
                <LocationHeader className="rounded-xl px-3 py-2 bg-black/25 backdrop-blur-sm border border-white/10" />
            </div>

            <div className="relative z-10 w-full max-w-5xl flex flex-col items-center gap-8 pt-10">
                <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.8, type: "spring" }}
                    className="space-y-6"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 mb-2">
                        <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
                        <span className="text-sm font-semibold text-white tracking-wide">Premium Dining Experience</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white mb-2 drop-shadow-2xl tracking-tighter leading-tight px-2">
                        Taste the
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-400 ml-3">
                            Extraordinary
                        </span>
                    </h1>

                    {/* Featured Preview Card */}
                    <div className="h-20 flex items-center justify-center overflow-hidden">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentFeature}
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: -20, opacity: 0 }}
                                transition={{ duration: 0.5 }}
                                className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                            >
                                <div className="text-left">
                                    <p className="text-orange-300 text-xs font-bold uppercase tracking-wider">Featured Now</p>
                                    <h3 className="text-white font-bold text-lg leading-tight">{FEATURED_ITEMS[currentFeature].title}</h3>
                                    <div className="flex items-center gap-3 text-xs text-gray-300 mt-1">
                                        <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {FEATURED_ITEMS[currentFeature].rating}</span>
                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {FEATURED_ITEMS[currentFeature].time}</span>
                                    </div>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <ArrowRight className="w-5 h-5 text-white" />
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 pt-4">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500/90 to-orange-600/90 backdrop-blur-md px-4 py-2 rounded-full font-semibold text-white shadow-xl border border-white/20 text-sm"
                        >
                            <Zap className="h-4 w-4" />
                            <span>Free Delivery</span>
                        </motion.div>
                        <div className="w-1 h-1 bg-white/40 rounded-full hidden sm:block" />
                        <span className="text-white/80 font-medium">Over 500+ Top Restaurants</span>
                    </div>
                </motion.div>

                <motion.div
                    className="w-full max-w-2xl mt-4"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="bg-white/10 backdrop-blur-xl p-3 rounded-[2rem] border border-white/20 shadow-2xl premium-glow">
                        <SearchBar />
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
