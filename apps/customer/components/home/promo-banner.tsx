"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Sparkles, Percent, Truck, Clock, Gift, Zap } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

interface PromoBanner {
    id: string
    title: string
    subtitle: string
    cta: string
    href: string
    gradient: string
    icon: any
    image?: string
}

const defaultBanners: PromoBanner[] = [
    {
        id: "1",
        title: "50% OFF on First Order",
        subtitle: "Use code WELCOME50 at checkout",
        cta: "Order Now",
        href: "/?promo=WELCOME50",
        gradient: "from-orange-500 via-red-500 to-pink-600",
        icon: Percent
    },
    {
        id: "2",
        title: "Free Delivery All Weekend",
        subtitle: "No minimum order required",
        cta: "Explore Restaurants",
        href: "/",
        gradient: "from-emerald-500 via-teal-500 to-cyan-600",
        icon: Truck
    },
    {
        id: "3",
        title: "Premium Membership",
        subtitle: "Unlimited free delivery + 3x points",
        cta: "Go Premium",
        href: "/premium",
        gradient: "from-purple-500 via-violet-500 to-indigo-600",
        icon: Sparkles
    },
    {
        id: "4",
        title: "Lightning Fast Delivery",
        subtitle: "Get your food in under 30 mins",
        cta: "Order Express",
        href: "/?filter=express",
        gradient: "from-amber-500 via-yellow-500 to-orange-500",
        icon: Zap
    }
]

interface PromoBannerCarouselProps {
    banners?: PromoBanner[]
}

export function PromoBannerCarousel({ banners = defaultBanners }: PromoBannerCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [direction, setDirection] = useState(0)
    const [isAutoPlaying, setIsAutoPlaying] = useState(true)

    const nextSlide = useCallback(() => {
        setDirection(1)
        setCurrentIndex((prev) => (prev + 1) % banners.length)
    }, [banners.length])

    const prevSlide = () => {
        setDirection(-1)
        setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length)
    }

    const goToSlide = (index: number) => {
        setDirection(index > currentIndex ? 1 : -1)
        setCurrentIndex(index)
    }

    // Auto-play
    useEffect(() => {
        if (!isAutoPlaying) return
        const interval = setInterval(nextSlide, 5000)
        return () => clearInterval(interval)
    }, [isAutoPlaying, nextSlide])

    const currentBanner = banners[currentIndex]
    const Icon = currentBanner.icon

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 300 : -300,
            opacity: 0
        }),
        center: {
            x: 0,
            opacity: 1
        },
        exit: (direction: number) => ({
            x: direction < 0 ? 300 : -300,
            opacity: 0
        })
    }

    return (
        <div 
            className="relative overflow-hidden rounded-2xl"
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
        >
            <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                    key={currentIndex}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                    <Link href={currentBanner.href}>
                        <div className={`relative bg-gradient-to-r ${currentBanner.gradient} p-6 md:p-8 min-h-[180px] md:min-h-[200px]`}>
                            {/* Background Pattern */}
                            <div className="absolute inset-0 opacity-10">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
                                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2" />
                            </div>

                            {/* Content */}
                            <div className="relative z-10 flex items-center justify-between h-full">
                                <div className="space-y-3 max-w-md">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                            <Icon className="w-5 h-5 text-white" />
                                        </div>
                                        <span className="text-white/80 text-sm font-medium">Limited Time Offer</span>
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
                                        {currentBanner.title}
                                    </h2>
                                    <p className="text-white/80 text-sm md:text-base">
                                        {currentBanner.subtitle}
                                    </p>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="mt-2 px-6 py-2.5 bg-white text-gray-900 font-bold rounded-xl shadow-lg hover:shadow-xl transition-shadow"
                                    >
                                        {currentBanner.cta}
                                    </motion.button>
                                </div>

                                {/* Decorative Icon */}
                                <div className="hidden md:block">
                                    <motion.div
                                        animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                                        transition={{ duration: 3, repeat: Infinity }}
                                        className="w-32 h-32 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center"
                                    >
                                        <Icon className="w-16 h-16 text-white/80" />
                                    </motion.div>
                                </div>
                            </div>
                        </div>
                    </Link>
                </motion.div>
            </AnimatePresence>

            {/* Navigation Arrows */}
            <button
                onClick={prevSlide}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>
            <button
                onClick={nextSlide}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
                <ChevronRight className="w-5 h-5" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {banners.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`h-2 rounded-full transition-all ${
                            index === currentIndex 
                                ? "w-6 bg-white" 
                                : "w-2 bg-white/50 hover:bg-white/70"
                        }`}
                    />
                ))}
            </div>
        </div>
    )
}

export function PromoBannerSkeleton() {
    return (
        <div className="bg-gray-200 dark:bg-gray-800 rounded-2xl h-[180px] md:h-[200px] animate-pulse" />
    )
}
