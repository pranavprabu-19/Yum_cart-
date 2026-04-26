"use client"

import { MenuItem } from "@prisma/client"
import { useCart } from "./providers"
import Image from "next/image"
import { Plus, Sparkles } from "lucide-react"
import { motion } from "framer-motion"
import { useState } from "react"

import { formatPrice } from "@yum-cart/lib"

export default function MenuItemCard({ item, restaurantId }: { item: MenuItem, restaurantId: string }) {
    const { addToCart } = useCart()
    const currency = "INR"
    const [isAdding, setIsAdding] = useState(false)

    const handleAdd = () => {
        setIsAdding(true)
        addToCart({ ...item, quantity: 1, restaurantId })
        setTimeout(() => setIsAdding(false), 300)
    }

    return (
        <motion.div
            className="group premium-card flex overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
        >
            <div className="flex-1 p-3 sm:p-4 md:p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                            <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors truncate">
                                {item.name}
                            </h3>
                            {item.isVeg && (
                                <span className="text-[10px] sm:text-xs font-bold text-green-600 bg-green-50 px-1.5 sm:px-2 py-0.5 rounded border border-green-200 flex-shrink-0">
                                    VEG
                                </span>
                            )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed mt-1">
                            {item.description}
                        </p>
                    </div>
                </div>

                <div className="mt-auto pt-3 sm:pt-4 flex items-center justify-between border-t border-gray-100 gap-2">
                    <div className="flex flex-col min-w-0">
                        <span className="text-lg sm:text-xl font-bold text-gray-900">{formatPrice(item.price, currency)}</span>
                        {item.category && (
                            <span className="text-[10px] sm:text-xs text-gray-500 mt-0.5 truncate">{item.category}</span>
                        )}
                    </div>
                    <motion.button
                        onClick={handleAdd}
                        whileTap={{ scale: 0.9 }}
                        className="relative bg-gradient-to-r from-orange-500 to-orange-600 text-white p-2.5 sm:p-3 rounded-xl shadow-lg hover:shadow-xl active:shadow-md transition-all duration-200 group/btn overflow-hidden touch-manipulation flex-shrink-0 min-w-[44px] min-h-[44px] items-center justify-center"
                        aria-label="Add to cart"
                    >
                        <motion.div
                            animate={isAdding ? { rotate: 180, scale: 1.2 } : { rotate: 0, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            className="flex items-center justify-center"
                        >
                            <Plus className="h-4 w-4 sm:h-5 sm:w-5 relative z-10" />
                        </motion.div>
                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                    </motion.button>
                </div>
            </div>

            {item.image && (
                <div className="relative h-full w-24 sm:w-28 md:w-32 flex-shrink-0 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden gpu-accelerated">
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 96px, 112px"
                        className="object-cover transition-transform duration-300"
                        loading="lazy"
                    />
                </div>
            )}
        </motion.div>
    )
}
