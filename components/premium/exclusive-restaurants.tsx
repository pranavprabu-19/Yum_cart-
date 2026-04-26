"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Crown, Star, Lock, Sparkles, MapPin, Clock, ChevronRight,
    Heart, Percent, Truck, Shield, Award, Utensils
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface Restaurant {
    id: string
    name: string
    description: string | null
    image: string | null
    address: string
    rating: number
    reviewCount: number
    cuisine: string | null
    isPremiumPartner: boolean
}

interface ExclusiveRestaurantsProps {
    restaurants: Restaurant[]
    isPremium: boolean
}

export function ExclusiveRestaurants({ restaurants, isPremium }: ExclusiveRestaurantsProps) {
    const [hoveredId, setHoveredId] = useState<string | null>(null)

    const premiumRestaurants = restaurants.filter(r => r.isPremiumPartner)
    const featuredRestaurant = premiumRestaurants[0]

    if (premiumRestaurants.length === 0) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                    <Crown className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Coming Soon</h3>
                    <p className="text-gray-400">Premium restaurants are being added to your area</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
            >
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-4 py-2 rounded-full border border-amber-500/30 mb-4">
                    <Crown className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-bold text-amber-400">Premium Exclusive</span>
                </div>
                <h1 className="text-3xl font-black text-white mb-2">Elite Restaurants</h1>
                <p className="text-gray-400">Handpicked premium dining experiences, exclusive to members</p>
            </motion.div>

            {/* Premium Benefits Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-r from-amber-600/20 via-orange-600/20 to-red-600/20 rounded-2xl border border-amber-500/30 p-5"
            >
                <div className="flex flex-wrap items-center justify-center gap-6">
                    {[
                        { icon: Truck, label: "Free Priority Delivery" },
                        { icon: Percent, label: "Exclusive 20% Off" },
                        { icon: Shield, label: "VIP Treatment" },
                        { icon: Award, label: "Chef's Specials" }
                    ].map((benefit, i) => (
                        <div key={benefit.label} className="flex items-center gap-2">
                            <benefit.icon className="w-5 h-5 text-amber-400" />
                            <span className="text-sm font-medium text-white">{benefit.label}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Featured Restaurant */}
            {featuredRestaurant && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="relative overflow-hidden rounded-3xl"
                >
                    {/* Background Image */}
                    <div className="absolute inset-0">
                        {featuredRestaurant.image ? (
                            <Image
                                src={featuredRestaurant.image}
                                alt={featuredRestaurant.name}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-amber-600 to-orange-700" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="relative z-10 p-8 min-h-[300px] flex flex-col justify-end">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="flex items-center gap-1 bg-amber-500/20 backdrop-blur-sm px-3 py-1 rounded-full border border-amber-500/30">
                                <Crown className="w-4 h-4 text-amber-400" />
                                <span className="text-xs font-bold text-amber-400">Featured</span>
                            </span>
                            <span className="flex items-center gap-1 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span className="text-sm font-bold text-white">{featuredRestaurant.rating.toFixed(1)}</span>
                            </span>
                        </div>

                        <h2 className="text-3xl font-black text-white mb-2">{featuredRestaurant.name}</h2>
                        <p className="text-gray-300 mb-4 max-w-xl">{featuredRestaurant.description}</p>

                        <div className="flex items-center gap-4 mb-6">
                            <span className="flex items-center gap-1 text-sm text-gray-300">
                                <Utensils className="w-4 h-4" />
                                {featuredRestaurant.cuisine || "Multi-cuisine"}
                            </span>
                            <span className="flex items-center gap-1 text-sm text-gray-300">
                                <MapPin className="w-4 h-4" />
                                {featuredRestaurant.address}
                            </span>
                        </div>

                        {isPremium ? (
                            <Link
                                href={`/restaurant/${featuredRestaurant.id}`}
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-amber-500/30 hover:shadow-xl transition-shadow w-fit"
                            >
                                <Sparkles className="w-5 h-5" />
                                View Menu
                                <ChevronRight className="w-5 h-5" />
                            </Link>
                        ) : (
                            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white font-bold px-6 py-3 rounded-xl border border-white/20 w-fit">
                                <Lock className="w-5 h-5" />
                                Premium Members Only
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Restaurant Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {premiumRestaurants.slice(1).map((restaurant, i) => (
                    <motion.div
                        key={restaurant.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        onMouseEnter={() => setHoveredId(restaurant.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        className="group relative"
                    >
                        {isPremium ? (
                            <Link href={`/restaurant/${restaurant.id}`}>
                                <RestaurantCard 
                                    restaurant={restaurant} 
                                    isHovered={hoveredId === restaurant.id}
                                    isPremium={isPremium}
                                />
                            </Link>
                        ) : (
                            <RestaurantCard 
                                restaurant={restaurant} 
                                isHovered={hoveredId === restaurant.id}
                                isPremium={isPremium}
                            />
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Upgrade CTA for non-premium users */}
            {!isPremium && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/30 p-8 text-center"
                >
                    <Crown className="w-12 h-12 text-amber-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Unlock Premium Restaurants</h3>
                    <p className="text-gray-400 mb-6 max-w-md mx-auto">
                        Get exclusive access to our handpicked premium restaurants with special menus, priority delivery, and VIP treatment.
                    </p>
                    <Link
                        href="/premium"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-amber-500/30"
                    >
                        <Sparkles className="w-5 h-5" />
                        Upgrade to Premium
                    </Link>
                </motion.div>
            )}
        </div>
    )
}

function RestaurantCard({ 
    restaurant, 
    isHovered, 
    isPremium 
}: { 
    restaurant: Restaurant
    isHovered: boolean
    isPremium: boolean
}) {
    return (
        <div className={`relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border transition-all duration-300 ${
            isHovered ? "border-amber-500/50 shadow-lg shadow-amber-500/20" : "border-white/10"
        }`}>
            {/* Image */}
            <div className="relative h-40 overflow-hidden">
                {restaurant.image ? (
                    <Image
                        src={restaurant.image}
                        alt={restaurant.name}
                        fill
                        className={`object-cover transition-transform duration-300 ${isHovered ? "scale-110" : ""}`}
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-amber-600 to-orange-700" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
                
                {/* Premium Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1 bg-amber-500/90 backdrop-blur-sm px-2 py-1 rounded-lg">
                    <Crown className="w-3 h-3 text-white" />
                    <span className="text-[10px] font-bold text-white">PREMIUM</span>
                </div>

                {/* Rating */}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-bold text-white">{restaurant.rating.toFixed(1)}</span>
                </div>

                {/* Lock Overlay for non-premium */}
                {!isPremium && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                        <div className="text-center">
                            <Lock className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                            <span className="text-xs font-bold text-white">Premium Only</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-bold text-white text-lg mb-1 truncate">{restaurant.name}</h3>
                <p className="text-sm text-gray-400 mb-3 flex items-center gap-1">
                    <Utensils className="w-3 h-3" />
                    {restaurant.cuisine || "Multi-cuisine"}
                </p>

                {/* Benefits */}
                <div className="flex flex-wrap gap-2">
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded-full">
                        Free Delivery
                    </span>
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-1 rounded-full">
                        20% Off
                    </span>
                </div>
            </div>

            {/* Bottom Glow */}
            <AnimatePresence>
                {isHovered && isPremium && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-amber-500 to-transparent"
                    />
                )}
            </AnimatePresence>
        </div>
    )
}
