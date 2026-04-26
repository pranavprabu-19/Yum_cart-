"use client"

import { useCart } from "@/components/providers"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { syncCartToDB } from "@/actions/cart"
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react"
import { formatPrice } from "@yum-cart/lib"
import { motion } from "framer-motion"
import { useState } from "react"

export default function CartPage() {
    const { cartItems: items, updateItemQuantity: updateQuantity, removeFromCart: removeItem, cartTotal: total } = useCart()
    const currency = "USD"
    const router = useRouter()
    const [isSyncing, setIsSyncing] = useState(false)

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 modern-page">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="w-32 h-32 bg-gradient-to-br from-orange-100 to-yellow-100 rounded-full flex items-center justify-center mb-8 shadow-xl"
                >
                    <ShoppingBag className="h-16 w-16 text-orange-500" />
                </motion.div>
                <motion.h2
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl font-bold text-foreground mb-3"
                >
                    Your cart is empty
                </motion.h2>
                <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-muted-foreground mb-8 text-lg"
                >
                    Looks like you haven&apos;t added anything yet.
                </motion.p>
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold hover:shadow-xl hover:scale-105 transition-all duration-200 premium-glow"
                    >
                        Start Ordering
                        <ArrowRight className="h-5 w-5" />
                    </Link>
                </motion.div>
            </div>
        )
    }

    const deliveryFee = 40
    const tax = total * 0.18
    const finalTotal = total + deliveryFee + tax

    return (
        <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-12 max-w-6xl modern-page min-h-screen">
            <div className="mb-6 sm:mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-2">
                    Your <span className="text-gradient-premium">Cart</span>
                </h1>
                <p className="text-muted-foreground text-base sm:text-lg">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                <div className="lg:col-span-2 space-y-3 sm:space-y-4 order-2 lg:order-1">
                    {items.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileTap={{ scale: 0.98 }}
                            className="group premium-card flex gap-3 sm:gap-5 p-4 sm:p-5 hover:shadow-2xl active:shadow-lg"
                        >
                            <div className="relative h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-accent to-muted shadow-lg group-hover:shadow-xl transition-all">
                                <Image
                                    src={item.image || "/placeholder.jpg"}
                                    alt={item.name}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                            </div>
                            <div className="flex-1 flex flex-col justify-between min-w-0">
                                <div className="flex justify-between items-start mb-2 sm:mb-3 gap-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors mb-1 truncate">
                                            {item.name}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-muted-foreground">Price: {formatPrice(item.price, currency)}</p>
                                    </div>
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => removeItem(item.id)}
                                        className="p-2 sm:p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all duration-200 group/delete flex-shrink-0 touch-manipulation"
                                        aria-label="Remove item"
                                    >
                                        <Trash2 className="h-4 w-4 sm:h-5 sm:w-5 group-hover/delete:scale-110 transition-transform" />
                                    </motion.button>
                                </div>
                                <div className="flex justify-between items-center gap-2">
                                    <div className="flex items-center gap-1 sm:gap-2 bg-gradient-to-r from-accent/70 to-accent rounded-xl p-0.5 sm:p-1 border border-border/70">
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => updateQuantity(item.id, -1)}
                                            className="p-2 sm:p-2.5 hover:bg-background rounded-lg shadow-sm transition-all duration-200 text-foreground/80 hover:text-primary touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus className="h-4 w-4 sm:h-5 sm:w-5" />
                                        </motion.button>
                                        <span className="text-sm sm:text-base font-bold text-foreground w-8 sm:w-10 text-center">{item.quantity}</span>
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => updateQuantity(item.id, 1)}
                                            className="p-2 sm:p-2.5 hover:bg-background rounded-lg shadow-sm transition-all duration-200 text-foreground/80 hover:text-primary touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
                                            aria-label="Increase quantity"
                                        >
                                            <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                                        </motion.button>
                                    </div>
                                    <span className="font-bold text-lg sm:text-xl text-foreground">{formatPrice(item.price * item.quantity, currency)}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="lg:col-span-1 order-1 lg:order-2">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="premium-card p-4 sm:p-6 lg:sticky lg:top-24"
                    >
                        <h3 className="font-bold text-xl mb-6 text-foreground flex items-center gap-2">
                            <ShoppingBag className="h-5 w-5 text-orange-600" />
                            Order Summary
                        </h3>
                        <div className="space-y-4 text-sm mb-6">
                            <div className="flex justify-between text-muted-foreground">
                                <span className="font-medium">Subtotal</span>
                                <span className="font-semibold">{formatPrice(total, currency)}</span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                                <span className="font-medium">Delivery Fee</span>
                                <span className="font-semibold">{formatPrice(deliveryFee, currency)}</span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                                <span className="font-medium">Tax (18% GST)</span>
                                <span className="font-semibold">{formatPrice(tax, currency)}</span>
                            </div>
                            <div className="border-t-2 border-border/70 pt-4 flex justify-between font-bold text-lg text-foreground">
                                <span>Total</span>
                                <span className="text-gradient-premium text-2xl">{formatPrice(finalTotal, currency)}</span>
                            </div>
                        </div>
                        <button
                            onClick={async () => {
                                setIsSyncing(true)
                                try {
                                    await syncCartToDB(items)
                                    router.push("/checkout")
                                } catch (error) {
                                    console.error(error)
                                } finally {
                                    setIsSyncing(false)
                                }
                            }}
                            disabled={isSyncing}
                            className="group block w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white text-center py-3 sm:py-4 rounded-xl font-bold hover:shadow-xl active:scale-95 transition-all duration-200 premium-glow relative overflow-hidden touch-manipulation disabled:opacity-50"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-2 text-sm sm:text-base">
                                {isSyncing ? "Preparing Checkout..." : "Proceed to Checkout"}
                                {!isSyncing && <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />}
                            </span>
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        </button>
                    </motion.div>
                </div>
            </div>
        </div>
    )
}
