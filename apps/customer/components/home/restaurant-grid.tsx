"use client"

import { motion, useReducedMotion } from "framer-motion"
import RestaurantCard from "@/components/restaurant-card"
import Link from "next/link"

interface RestaurantGridProps {
    restaurants: any[]
    title: string
}

export function RestaurantGrid({ restaurants, title }: RestaurantGridProps) {
    const prefersReducedMotion = useReducedMotion()

    return (
        <div className="container mx-auto px-4 mt-16 pb-20">
            <div className="flex items-center justify-between mb-10">
                <motion.h2
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={prefersReducedMotion ? {} : { duration: 0.3 }}
                    className="text-3xl md:text-4xl font-extrabold text-foreground"
                >
                    {title.includes("Restaurants") ? (
                        <>
                            {title.split(" ")[0]}{" "}
                            <span className="text-gradient-premium">{title.split(" ").slice(1).join(" ")}</span>
                        </>
                    ) : (
                        <span className="text-gradient-premium">{title}</span>
                    )}
                </motion.h2>
            </div>

            {restaurants.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
                    {restaurants.map((restaurant, index) => (
                        <motion.div
                            key={restaurant.id}
                            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={prefersReducedMotion ? {} : { duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
                            viewport={{ once: true, margin: "-50px" }}
                            className="gpu-accelerated"
                        >
                            <RestaurantCard restaurant={restaurant} />
                        </motion.div>
                    ))}
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20 bg-card/60 rounded-3xl border border-dashed border-border"
                >
                    <p className="text-muted-foreground text-xl font-medium">No restaurants found in this category.</p>
                    <Link href="/" className="mt-4 inline-block text-primary font-bold hover:underline">
                        View all restaurants
                    </Link>
                </motion.div>
            )}
        </div>
    )
}
