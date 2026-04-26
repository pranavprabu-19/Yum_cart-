"use client"

import { useCart } from "@/components/providers"
import { createOrderV2 } from "@/actions/create-order-v2"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { formatPrice } from "@/lib/utils"
import { calculateDeliveryFee, calculateLoyaltyPoints } from "@/lib/premium"
import { Crown, Sparkles, Zap } from "lucide-react"
import { motion } from "framer-motion"

import BackButton from "@/components/back-button"
import GooglePayButton from "@/components/google-pay-button"

interface CheckoutClientProps {
    initialAddress?: string | null
    userLat?: number | null
    userLng?: number | null
    isPremium?: boolean
    hasFreeDelivery?: boolean
    hasPriorityDelivery?: boolean
    loyaltyPointsMultiplier?: number
}

export default function CheckoutClient({
    initialAddress,
    userLat,
    userLng,
    isPremium = false,
    hasFreeDelivery = false,
    hasPriorityDelivery = false,
    loyaltyPointsMultiplier = 1
}: CheckoutClientProps) {
    const { items, total, clearCart, currency: cartCurrency } = useCart()
    const router = useRouter()
    const [address, setAddress] = useState(initialAddress || "")
    const [loading, setLoading] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState("COD")
    const [errorMessage, setErrorMessage] = useState("")
    const [isPriorityOrder, setIsPriorityOrder] = useState(isPremium && hasPriorityDelivery)

    // Tax Logic (Standardized for India)
    const deliveryFee = calculateDeliveryFee(total, isPremium, hasFreeDelivery)
    const taxRate = 0.18 // 18% GST
    const taxAmount = total * taxRate
    const cgst = total * 0.09
    const sgst = total * 0.09
    const finalTotal = total + deliveryFee + taxAmount

    const loyaltyPointsEarned = calculateLoyaltyPoints(finalTotal, loyaltyPointsMultiplier)

    useEffect(() => {
        if (items.length === 0) {
            router.push("/cart")
        }
    }, [items, router])

    if (items.length === 0) return null

    const handlePlaceOrder = async () => {
        setErrorMessage("")
        await processOrder()
    }

    const processOrder = async () => {
        setLoading(true)
        setErrorMessage("")

        const res = await createOrderV2({
            restaurantId: items[0].restaurantId,
            total: finalTotal,
            address,
            items: items.map(i => ({ menuItemId: i.id, quantity: i.quantity, price: i.price })),
            paymentMethod: paymentMethod === "GOOGLE_PAY" ? "CARD" : paymentMethod, // Map internal GPay to Card or similar enum
            isPriority: isPriorityOrder,
            deliveryFee: deliveryFee,
            discount: 0
        })

        if (res.error) {
            setErrorMessage(res.error)
            setLoading(false)
        } else {
            clearCart()
            router.push(`/order/${res.orderId}`)
        }
    }

    return (
        <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 max-w-2xl">
            <BackButton />
            <div className={`flex items-center justify-between mb-6 sm:mb-8`}>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Checkout</h1>
                {isPremium && (
                    <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-full text-xs sm:text-sm font-bold">
                        <Crown className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span>Premium</span>
                    </div>
                )}
            </div>

            {/* Premium Benefits Banner */}
            {isPremium && (
                <div className="bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl p-4 mb-6 text-white">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-5 w-5" />
                        <span className="font-bold">Premium Benefits Active</span>
                    </div>
                    <div className="text-sm space-y-1 text-orange-50">
                        {hasFreeDelivery && total >= 100 && (
                            <p>✓ Free delivery applied</p>
                        )}
                        {hasPriorityDelivery && (
                            <p>✓ Priority delivery available (30% faster)</p>
                        )}
                        <p>✓ Earn {loyaltyPointsMultiplier}x loyalty points</p>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 space-y-6">
                {/* Address & Payment Selection UI */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Delivery Address</h2>
                        {initialAddress && address !== initialAddress && (
                            <span className="text-xs text-orange-600 bg-orange-50 dark:bg-orange-950/50 dark:text-orange-400 px-2 py-1 rounded">Buying for someone else?</span>
                        )}
                    </div>

                    <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Enter your full address..."
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-200 outline-none bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                        rows={3}
                    />

                    <button
                        type="button"
                        onClick={() => {
                            if (!navigator.geolocation) {
                                alert("Geolocation is not supported by your browser.")
                                return
                            }
                            // Show loading state implicitly or explicit toast
                            navigator.geolocation.getCurrentPosition(async (pos) => {
                                const { latitude, longitude } = pos.coords
                                if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
                                    try {
                                        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`)
                                        const data = await res.json()
                                        if (data.status === "OK" && data.results?.[0]) {
                                            const formattedAddress = data.results[0].formatted_address
                                            setAddress(formattedAddress)
                                        } else {
                                            alert("Could not fetch address details.")
                                        }
                                    } catch (e) {
                                        console.error("Geocoding failed", e)
                                        alert("Failed to fetch address details.")
                                    }
                                } else {
                                    alert("Google Maps API Key missing.")
                                }
                            }, (err) => {
                                console.warn(err)
                                alert("Failed to get current location. Please enable permissions.")
                            })
                        }}
                        className="mt-2 text-sm text-orange-600 font-medium hover:underline flex items-center gap-1"
                    >
                        <Zap className="h-3 w-3" />
                        Use my current location
                    </button>

                    {!initialAddress && (
                        <p className="text-xs text-gray-400 mt-2">
                            Tip: Save your address in profile settings to auto-fill this next time.
                        </p>
                    )}
                </div>

                <div>
                    <h2 className="text-lg sm:text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">Payment Method</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setPaymentMethod("COD")}
                            className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition-all touch-manipulation min-h-[60px] ${paymentMethod === "COD" ? "border-orange-600 bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-500" : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 active:bg-gray-50 dark:active:bg-gray-800"}`}
                        >
                            Cash on Delivery
                        </motion.button>

                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setPaymentMethod("WALLET")}
                            className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition-all touch-manipulation min-h-[60px] ${paymentMethod === "WALLET" ? "border-purple-600 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400" : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 active:bg-gray-50 dark:active:bg-gray-800"}`}
                        >
                            YumWallet
                        </motion.button>

                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setPaymentMethod("GOOGLE_PAY")}
                            className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition-all touch-manipulation min-h-[60px] sm:col-span-2 ${paymentMethod === "GOOGLE_PAY" ? "border-black dark:border-gray-200 bg-gray-50 dark:bg-gray-800 text-black dark:text-white" : "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 active:bg-gray-50 dark:active:bg-gray-800"}`}
                        >
                            Google Pay
                        </motion.button>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-2">
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Subtotal</span>
                        <span>{formatPrice(total, cartCurrency)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-2">
                            Delivery Fee
                            {hasFreeDelivery && total >= 100 && (
                                <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                    <Sparkles className="h-3 w-3" />
                                    Free
                                </span>
                            )}
                        </span>
                        <span className={hasFreeDelivery && total >= 100 ? "line-through text-gray-400 dark:text-gray-600" : ""}>
                            {hasFreeDelivery && total >= 100 ? (
                                <span className="text-green-600 dark:text-green-400 font-bold ml-2">FREE</span>
                            ) : (
                                formatPrice(deliveryFee, cartCurrency)
                            )}
                        </span>
                    </div>

                    {isPremium && hasPriorityDelivery && (
                        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800/50 rounded-lg p-3">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isPriorityOrder}
                                    onChange={(e) => setIsPriorityOrder(e.target.checked)}
                                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                                />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <Zap className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                        <span className="font-bold text-gray-900 dark:text-gray-100">Priority Delivery</span>
                                        <span className="text-xs bg-orange-200 dark:bg-orange-900/50 text-orange-800 dark:text-orange-200 px-2 py-0.5 rounded-full">30% Faster</span>
                                    </div>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Get your order delivered 30% faster with priority queue</p>
                                </div>
                            </label>
                        </div>
                    )}

                    <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm">
                        <span>CGST (9%)</span>
                        <span>{formatPrice(cgst, cartCurrency)}</span>
                    </div>

                    <div className="flex justify-between text-gray-600 dark:text-gray-400 text-sm">
                        <span>SGST (9%)</span>
                        <span>{formatPrice(sgst, cartCurrency)}</span>
                    </div>

                    <div className="flex justify-between text-xl font-bold pt-4 text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 mt-4">
                        <span>Total to Pay</span>
                        <span>{formatPrice(finalTotal, cartCurrency)}</span>
                    </div>

                    {loyaltyPointsEarned > 0 && (
                        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-lg p-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-sm font-medium text-gray-900 dark:text-gray-200">Loyalty Points Earned</span>
                            </div>
                            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">+{loyaltyPointsEarned}</span>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2 mt-4 animate-in fade-in slide-in-from-top-2">
                            <span className="font-bold">Error:</span> {errorMessage}
                        </div>
                    )}

                    {paymentMethod === "GOOGLE_PAY" ? (
                        <div className="mt-6">
                            <GooglePayButton
                                totalPrice={finalTotal.toFixed(2)}
                                currencyCode={cartCurrency}
                                onPaymentSuccess={async (paymentData) => {
                                    await processOrder();
                                }}
                                onPaymentError={(err) => {
                                    console.error('Google Pay Error', err);
                                    setErrorMessage("Google Pay failed. Please try again.");
                                }}
                            />
                        </div>
                    ) : (
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={handlePlaceOrder}
                            disabled={loading || !address}
                            className="w-full py-3 sm:py-4 bg-orange-600 text-white rounded-xl font-bold text-base sm:text-lg hover:bg-orange-700 active:bg-orange-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-6 touch-manipulation"
                        >
                            {loading
                                ? "Processing..."

                                : paymentMethod === "WALLET"
                                    ? "Pay with Wallet"
                                    : "Place Order"
                            }
                        </motion.button>
                    )}
                </div>
            </div>
        </div>
    )
}


