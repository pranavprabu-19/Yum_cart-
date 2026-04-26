"use client"

import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { GlassCard } from "@/components/ui/glass-card"

const categories = [
    { name: "South Indian", icon: "🍛", color: "from-orange-100 to-orange-200" },
    { name: "North Indian", icon: "🥘", color: "from-red-100 to-red-200" },
    { name: "Chinese", icon: "🍜", color: "from-yellow-100 to-yellow-200" },
    { name: "Biryani", icon: "🍗", color: "from-amber-100 to-amber-200" },
    { name: "Fast Food", icon: "🍔", color: "from-green-100 to-green-200" },
    { name: "Desserts", icon: "🍰", color: "from-pink-100 to-pink-200" },
]

export function CategoryGrid({ activeCategory }: { activeCategory?: string }) {
    const prefersReducedMotion = useReducedMotion()

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: prefersReducedMotion ? 0 : 0.05
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 10 },
        show: { opacity: 1, y: 0 }
    }
    return (
        <div className="container mx-auto px-4 mt-16 relative z-20">
            <div className="flex items-center justify-between mb-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center gap-3"
                >
                    <div className="w-1 h-10 bg-gradient-to-b from-orange-500 to-yellow-500 rounded-full" />
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                        Browse <span className="text-gradient-premium">Categories</span>
                    </h2>
                </motion.div>
                {activeCategory && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Link 
                            href="/" 
                            className="text-sm font-semibold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-4 py-2 rounded-xl transition-all duration-200"
                        >
                            Clear Filter
                        </Link>
                    </motion.div>
                )}
            </div>

            <motion.div
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-5"
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-100px" }}
            >
                {categories.map((cat, index) => (
                    <motion.div 
                        key={cat.name} 
                        variants={item}
                        whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="gpu-accelerated"
                    >
                        <Link href={`/?category=${cat.name}`}>
                            <div
                                className={`
                                    premium-card p-3 sm:p-4 md:p-5 text-center cursor-pointer
                                    bg-gradient-to-br ${cat.color}
                                    ${activeCategory === cat.name 
                                        ? 'ring-2 sm:ring-4 ring-orange-400/50 shadow-2xl premium-glow' 
                                        : 'shadow-lg'
                                    }
                                    relative overflow-hidden group touch-manipulation gpu-accelerated
                                `}
                            >
                                <div className="text-3xl sm:text-4xl md:text-5xl mb-2 sm:mb-3 md:mb-4 drop-shadow-lg relative z-10">
                                    {cat.icon}
                                </div>
                                <div className={`font-bold text-gray-900 text-xs sm:text-sm relative z-10 ${activeCategory === cat.name ? 'text-orange-700' : ''}`}>
                                    {cat.name}
                                </div>
                                {activeCategory === cat.name && !prefersReducedMotion && (
                                    <motion.div
                                        className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 sm:w-3 sm:h-3 bg-orange-500 rounded-full"
                                        animate={{ scale: [1, 1.3, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    />
                                )}
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    )
}
