"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { RefreshCw, ShoppingCart, Check, AlertCircle, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface OrderItem {
    id: string
    name: string
    quantity: number
    price: number
    menuItemId: string
}

interface ReorderButtonProps {
    orderId: string
    items: OrderItem[]
    restaurantId: string
    restaurantName: string
    variant?: "default" | "compact" | "icon"
}

export function ReorderButton({ 
    orderId, 
    items, 
    restaurantId, 
    restaurantName,
    variant = "default" 
}: ReorderButtonProps) {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleReorder = async () => {
        setLoading(true)
        setError(null)

        try {
            const response = await fetch("/api/cart/reorder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, restaurantId })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to reorder")
            }

            setSuccess(true)
            
            // Redirect to cart after short delay
            setTimeout(() => {
                router.push("/cart")
            }, 1000)

        } catch (err: any) {
            setError(err.message || "Something went wrong")
            setTimeout(() => setError(null), 3000)
        } finally {
            setLoading(false)
        }
    }

    if (variant === "icon") {
        return (
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleReorder}
                disabled={loading || success}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                    success 
                        ? "bg-emerald-500 text-white" 
                        : "bg-orange-100 dark:bg-orange-900/30 text-orange-500 hover:bg-orange-200 dark:hover:bg-orange-900/50"
                }`}
                title="Reorder"
            >
                {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : success ? (
                    <Check className="w-5 h-5" />
                ) : (
                    <RefreshCw className="w-5 h-5" />
                )}
            </motion.button>
        )
    }

    if (variant === "compact") {
        return (
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReorder}
                disabled={loading || success}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    success
                        ? "bg-emerald-500 text-white"
                        : error
                            ? "bg-red-500 text-white"
                            : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
            >
                {loading ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Adding...
                    </>
                ) : success ? (
                    <>
                        <Check className="w-4 h-4" />
                        Added!
                    </>
                ) : error ? (
                    <>
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </>
                ) : (
                    <>
                        <RefreshCw className="w-4 h-4" />
                        Reorder
                    </>
                )}
            </motion.button>
        )
    }

    return (
        <div className="space-y-2">
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReorder}
                disabled={loading || success}
                className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                    success
                        ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                        : "bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/20 hover:shadow-xl"
                }`}
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding to cart...
                    </>
                ) : success ? (
                    <>
                        <Check className="w-5 h-5" />
                        Added to Cart!
                    </>
                ) : (
                    <>
                        <ShoppingCart className="w-5 h-5" />
                        Reorder ({items.length} items)
                    </>
                )}
            </motion.button>

            <AnimatePresence>
                {error && (
                    <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-sm text-red-500 text-center flex items-center justify-center gap-1"
                    >
                        <AlertCircle className="w-4 h-4" />
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>

            <p className="text-xs text-gray-400 text-center">
                From {restaurantName}
            </p>
        </div>
    )
}
