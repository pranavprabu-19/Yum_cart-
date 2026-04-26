"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    MapPin, CreditCard, Wallet, Clock, Truck, Crown, Sparkles,
    ChevronRight, Plus, Check, AlertCircle, Home, Briefcase,
    Users, Edit2, Trash2, ShoppingBag, Tag, Gift, QrCode, Minus, X
} from "lucide-react"
import Image from "next/image"
import { formatPrice } from "@yum-cart/lib"
import { useRouter } from "next/navigation"
import QRCode from "react-qr-code"
import AddAddressModal from "../add-address-modal"
import {
    calculateCheckoutPrices,
    calculateLoyaltyPointsValue,
    calculateWalletDeduction
} from "@/lib/checkout-calculations"
import { updateCartItemQuantity, removeCartItem } from "@/actions/cart"
import { calculateDistance, estimateDeliveryTime } from "@/lib/distance"
import { useCart } from "@/components/providers"

interface MenuItem {
    id: string
    name: string
    price: number
    image?: string
    isVeg: boolean
    restaurant: {
        id: string
        name: string
        address: string
    }
}

interface CartItem {
    id: string
    quantity: number
    menuItem: MenuItem
}

interface SavedAddress {
    id: string
    label: string
    address: string
    latitude?: number
    longitude?: number
}

interface User {
    id: string
    name: string
    email: string
    phone?: string
    address?: string
    latitude?: number
    longitude?: number
    walletBalance: number
    loyaltyPoints: number
}

interface CheckoutClientProps {
    user: User
    cartItems: CartItem[]
    savedAddresses: SavedAddress[]
    isPremium: boolean
}

export function CheckoutClient({ user, cartItems, savedAddresses, isPremium }: CheckoutClientProps) {
    const router = useRouter()
    const { clearCart } = useCart()
    const [selectedAddress, setSelectedAddress] = useState<SavedAddress | null>(
        savedAddresses[0] || null
    )
    const [paymentMethod, setPaymentMethod] = useState<"COD" | "WALLET" | "UPI">("COD")
    const [useWallet, setUseWallet] = useState(false)
    const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false)
    const [deliveryInstructions, setDeliveryInstructions] = useState("")
    const [isPlacingOrder, setIsPlacingOrder] = useState(false)
    const [showAddressModal, setShowAddressModal] = useState(false)
    const [upiState, setUpiState] = useState<"idle" | "verifying" | "verified">("idle")
    const [verifyingUpi, setVerifyingUpi] = useState(false)
    const [updatingItems, setUpdatingItems] = useState<Record<string, boolean>>({})
    const [validationErrors, setValidationErrors] = useState<Record<string, string | undefined>>({})

    const MINIMUM_ORDER_AMOUNT = 50 // Minimum order amount in rupees

    // Simulate UPI verification
    const handleVerifyUpi = () => {
        setVerifyingUpi(true)
        setTimeout(() => {
            setVerifyingUpi(false)
            setUpiState("verified")
        }, 3000)
    }

    // Reset UPI state on method change
    useEffect(() => {
        if (paymentMethod !== "UPI") setUpiState("idle")
    }, [paymentMethod])

    // Calculate totals using centralized calculation utility
    const subtotal = cartItems.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0)

    // Calculate loyalty points value
    const loyaltyPointsValue = useLoyaltyPoints
        ? calculateLoyaltyPointsValue(user.loyaltyPoints, subtotal)
        : 0

    // Calculate wallet deduction (we'll recalculate after getting the total)
    const packagingFee = 10
    const tempDeliveryFee = isPremium ? 0 : 40
    const tempTax = subtotal * 0.18 // 18% GST
    const tempTotalBeforeDiscounts = subtotal + tempTax + tempDeliveryFee + packagingFee

    const walletDeduction = useWallet
        ? calculateWalletDeduction(
            user.walletBalance,
            tempTotalBeforeDiscounts,
            loyaltyPointsValue
        )
        : 0

    // Calculate all prices using utility function
    const prices = calculateCheckoutPrices({
        subtotal,
        isPremium,
        packagingFee,
        loyaltyPointsValue,
        walletDeduction
    })

    const { tax, cgst, sgst, deliveryFee, total } = prices

    // Validate checkout data
    const validateCheckout = (): boolean => {
        const errors: Record<string, string> = {}

        // Validate address
        if (!selectedAddress) {
            errors.address = "Please select a delivery address"
        }

        // Validate minimum order amount
        if (total < MINIMUM_ORDER_AMOUNT) {
            errors.minimum = `Minimum order amount is ${formatPrice(MINIMUM_ORDER_AMOUNT)}`
        }

        // Validate wallet balance if using wallet
        if (paymentMethod === "WALLET" && user.walletBalance < total) {
            errors.wallet = `Insufficient wallet balance. You need ${formatPrice(total - user.walletBalance)} more`
        }

        // Validate wallet usage if checked
        if (useWallet && user.walletBalance === 0) {
            errors.walletUse = "Your wallet balance is empty"
        }

        // Validate loyalty points if using
        if (useLoyaltyPoints && user.loyaltyPoints === 0) {
            errors.loyalty = "You don't have any loyalty points"
        }

        // Validate cart has items
        if (cartItems.length === 0) {
            errors.cart = "Your cart is empty. Add items to proceed"
        }

        setValidationErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handlePlaceOrder = async () => {
        // Validate before placing order
        if (!validateCheckout()) {
            // Scroll to first error
            const firstErrorKey = Object.keys(validationErrors)[0]
            if (firstErrorKey) {
                const errorElement = document.querySelector(`[data-error="${firstErrorKey}"]`)
                if (errorElement) {
                    errorElement.scrollIntoView({ behavior: "smooth", block: "center" })
                }
            }
            return
        }

        setIsPlacingOrder(true)
        try {
            const response = await fetch("/api/orders/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    addressId: selectedAddress?.id,
                    paymentMethod,
                    useWallet,
                    useLoyaltyPoints,
                    deliveryInstructions,
                    isPriority: isPremium
                })
            })

            // Check if response is JSON
            const contentType = response.headers.get("content-type")
            if (!contentType?.includes("application/json")) {
                const text = await response.text()
                console.error("Non-JSON response:", text.substring(0, 200))
                throw new Error("Server returned an error. Please try again.")
            }

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to place order")
            }

            if (data.success && data.orderId) {
                // Clear any error states
                setValidationErrors({})
                // Clear the local cart state
                clearCart()
                // Redirect to order page
                router.push(`/order/${data.orderId}`)
            } else {
                throw new Error(data.error || "Failed to place order")
            }
        } catch (error: any) {
            console.error("Error placing order:", error)
            const errorMessage = error.message || "Failed to place order. Please try again."
            setValidationErrors({ order: errorMessage })
            alert(errorMessage)
        } finally {
            setIsPlacingOrder(false)
        }
    }

    // Handle quantity update
    const handleQuantityChange = async (itemId: string, newQuantity: number) => {
        if (newQuantity < 1) {
            handleRemoveItem(itemId)
            return
        }

        setUpdatingItems(prev => ({ ...prev, [itemId]: true }))
        try {
            const result = await updateCartItemQuantity(itemId, newQuantity)
            if (result.success) {
                router.refresh()
            } else if (result.error) {
                alert(result.error || "Failed to update quantity. Please try again.")
            }
        } catch (error) {
            console.error("Error updating quantity:", error)
            alert("Failed to update quantity. Please try again.")
        } finally {
            setUpdatingItems(prev => ({ ...prev, [itemId]: false }))
        }
    }

    // Handle remove item
    const handleRemoveItem = async (itemId: string) => {
        if (!confirm("Remove this item from your order?")) return

        setUpdatingItems(prev => ({ ...prev, [itemId]: true }))
        try {
            const result = await removeCartItem(itemId)
            if (result.success) {
                router.refresh()
            } else if (result.error) {
                alert(result.error || "Failed to remove item. Please try again.")
            }
        } catch (error) {
            console.error("Error removing item:", error)
            alert("Failed to remove item. Please try again.")
        } finally {
            setUpdatingItems(prev => ({ ...prev, [itemId]: false }))
        }
    }

    // Group items by restaurant
    const itemsByRestaurant = cartItems.reduce((acc, item) => {
        const restaurantId = item.menuItem.restaurant.id
        if (!acc[restaurantId]) {
            acc[restaurantId] = {
                restaurant: item.menuItem.restaurant,
                items: []
            }
        }
        acc[restaurantId].items.push(item)
        return acc
    }, {} as Record<string, { restaurant: MenuItem["restaurant"], items: CartItem[] }>)

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-600 via-red-600 to-pink-700 px-6 py-8">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            {isPremium && (
                                <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/30">
                                    <Crown className="w-4 h-4 text-amber-400" />
                                    <span className="text-xs font-bold text-white">Premium</span>
                                </div>
                            )}
                        </div>
                        <h1 className="text-3xl font-black text-white mb-1">Checkout</h1>
                        <p className="text-white/70">Review your order and complete payment</p>
                    </motion.div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Delivery Address */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                            data-error="address"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-orange-400" />
                                    Delivery Address
                                </h2>
                                <button
                                    onClick={() => setShowAddressModal(true)}
                                    className="flex items-center gap-1 text-sm text-orange-400 hover:text-orange-300 transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add New
                                </button>
                            </div>
                            {validationErrors.address && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2"
                                >
                                    <AlertCircle className="w-4 h-4 text-red-400" />
                                    <p className="text-sm text-red-400">{validationErrors.address}</p>
                                </motion.div>
                            )}

                            <div className="space-y-3">
                                {savedAddresses.map((address) => (
                                    <motion.button
                                        key={address.id}
                                        onClick={() => {
                                            setSelectedAddress(address)
                                            setValidationErrors(prev => ({ ...prev, address: undefined }))
                                        }}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedAddress?.id === address.id
                                            ? "border-orange-500 bg-orange-500/10"
                                            : "border-white/10 bg-white/5 hover:border-white/20"
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${address.label === "Home" ? "bg-blue-500/20 text-blue-400" :
                                                address.label === "Work" ? "bg-purple-500/20 text-purple-400" :
                                                    "bg-gray-500/20 text-gray-400"
                                                }`}>
                                                {address.label === "Home" ? <Home className="w-5 h-5" /> :
                                                    address.label === "Work" ? <Briefcase className="w-5 h-5" /> :
                                                        <MapPin className="w-5 h-5" />}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="font-bold text-white">{address.label}</p>
                                                    {selectedAddress?.id === address.id && (
                                                        <span className="px-2 py-0.5 text-xs font-bold bg-orange-500/20 text-orange-400 rounded-full">
                                                            Selected
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-400 mb-1">{address.address}</p>
                                                {selectedAddress?.id === address.id && (
                                                    <div className="flex items-center gap-1 mt-1">
                                                        <Check className="w-3 h-3 text-green-400" />
                                                        <p className="text-xs text-green-400">Address verified</p>
                                                    </div>
                                                )}
                                            </div>
                                            {selectedAddress?.id === address.id && (
                                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-500">
                                                    <Check className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        {/* Order Items */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                        >
                            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                                <ShoppingBag className="w-5 h-5 text-orange-400" />
                                Your Order
                            </h2>

                            <div className="space-y-6">
                                {Object.values(itemsByRestaurant).map(({ restaurant, items }) => (
                                    <div key={restaurant.id} className="space-y-3">
                                        <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                                            <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                                <Truck className="w-4 h-4 text-orange-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white">{restaurant.name}</p>
                                                <p className="text-xs text-gray-400">{restaurant.address}</p>
                                            </div>
                                        </div>

                                        {items.map((item) => (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex items-center gap-4 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                                            >
                                                {/* Item Image */}
                                                {item.menuItem.image ? (
                                                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                                                        <Image
                                                            src={item.menuItem.image}
                                                            alt={item.menuItem.name}
                                                            fill
                                                            className="object-cover"
                                                            sizes="64px"
                                                        />
                                                        <div className={`absolute top-1 left-1 w-3 h-3 rounded-full border-2 border-white ${item.menuItem.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                                    </div>
                                                ) : (
                                                    <div className={`w-16 h-16 rounded-lg flex items-center justify-center flex-shrink-0 ${item.menuItem.isVeg ? "bg-green-500/20" : "bg-red-500/20"}`}>
                                                        <div className={`w-8 h-8 rounded-full ${item.menuItem.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                                    </div>
                                                )}

                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-white truncate">{item.menuItem.name}</p>
                                                    <p className="text-sm text-gray-400">{formatPrice(item.menuItem.price)} each</p>

                                                    {/* Quantity Controls */}
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <div className="flex items-center gap-1 bg-white/10 rounded-lg border border-white/20">
                                                            <button
                                                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                                                disabled={updatingItems[item.id] || item.quantity <= 1}
                                                                className="p-1.5 hover:bg-white/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                <Minus className="w-3 h-3 text-white" />
                                                            </button>
                                                            <span className="px-2 py-1 text-sm font-bold text-white min-w-[2rem] text-center">
                                                                {updatingItems[item.id] ? "..." : item.quantity}
                                                            </span>
                                                            <button
                                                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                                                disabled={updatingItems[item.id]}
                                                                className="p-1.5 hover:bg-white/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                <Plus className="w-3 h-3 text-white" />
                                                            </button>
                                                        </div>
                                                        <button
                                                            onClick={() => handleRemoveItem(item.id)}
                                                            disabled={updatingItems[item.id]}
                                                            className="p-1.5 hover:bg-red-500/20 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                            title="Remove item"
                                                        >
                                                            <Trash2 className="w-3 h-3 text-red-400" />
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-bold text-white">{formatPrice(item.menuItem.price * item.quantity)}</p>
                                                    <p className="text-xs text-gray-400">{item.quantity}x {formatPrice(item.menuItem.price)}</p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        {/* Payment Method */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                        >
                            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                                <CreditCard className="w-5 h-5 text-orange-400" />
                                Payment Method
                            </h2>

                            <div className="space-y-4">
                                {[
                                    {
                                        id: "COD",
                                        label: "Cash on Delivery",
                                        icon: "💵",
                                        description: "Pay when you receive your order",
                                        color: "green"
                                    },
                                    {
                                        id: "WALLET",
                                        label: "YumWallet",
                                        icon: "👛",
                                        balance: user.walletBalance,
                                        description: "Fast & secure wallet payment",
                                        color: "blue"
                                    },
                                    {
                                        id: "UPI",
                                        label: "UPI / QR Code",
                                        icon: "📱",
                                        description: "Scan QR code with any UPI app",
                                        color: "purple"
                                    }
                                ].map((method) => (
                                    <div key={method.id}>
                                        <button
                                            onClick={() => setPaymentMethod(method.id as any)}
                                            className={`w-full p-4 rounded-xl border transition-all text-left premium-card group ${paymentMethod === method.id
                                                ? "border-orange-500 bg-orange-50/10 dark:bg-orange-900/10 shadow-lg shadow-orange-500/10"
                                                : "border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 hover:border-orange-200 dark:hover:border-orange-800"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-gray-100 dark:bg-gray-800 transition-colors ${paymentMethod === method.id ? "bg-orange-100 dark:bg-orange-900/30" : ""}`}>
                                                        {method.icon}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">{method.label}</p>
                                                            {method.id === "UPI" && (
                                                                <span className="px-2 py-0.5 text-xs font-bold bg-purple-500/20 text-purple-400 rounded-full">Recommended</span>
                                                            )}
                                                            {method.id === "WALLET" && method.balance !== undefined && method.balance >= total && (
                                                                <span className="px-2 py-0.5 text-xs font-bold bg-green-500/20 text-green-400 rounded-full">Sufficient</span>
                                                            )}
                                                            {method.id === "WALLET" && method.balance !== undefined && method.balance < total && (
                                                                <span className="px-2 py-0.5 text-xs font-bold bg-yellow-500/20 text-yellow-400 rounded-full">Low Balance</span>
                                                            )}
                                                        </div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{method.description}</p>
                                                        {method.balance !== undefined && (
                                                            <div className="mt-1 flex items-center gap-2">
                                                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Balance: <span className={method.balance >= total ? "text-green-500" : "text-yellow-500"}>{formatPrice(method.balance)}</span></p>
                                                                {method.balance < total && (
                                                                    <span className="text-xs text-gray-500">({formatPrice(total - method.balance)} needed)</span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${paymentMethod === method.id
                                                    ? "border-orange-500 bg-orange-500"
                                                    : "border-gray-300 dark:border-gray-600"
                                                    }`}>
                                                    {paymentMethod === method.id && (
                                                        <Check className="w-4 h-4 text-white" />
                                                    )}
                                                </div>
                                            </div>
                                        </button>

                                        {/* UPI Section */}
                                        <AnimatePresence>
                                            {paymentMethod === method.id && method.id === "UPI" && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-4 p-6 bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800 flex flex-col items-center gap-6 shadow-inner">
                                                        <div className="text-center">
                                                            <p className="font-bold text-gray-900 dark:text-white mb-1">Scan to Pay</p>
                                                            <p className="text-sm text-gray-500">Use any UPI app to scan the code</p>
                                                        </div>

                                                        {upiState === "verified" ? (
                                                            <div className="flex flex-col items-center gap-3 py-6">
                                                                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center animate-bounce">
                                                                    <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
                                                                </div>
                                                                <p className="font-bold text-green-600 dark:text-green-400">Payment Verified!</p>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
                                                                <QRCode
                                                                    value={`upi://pay?pa=yumcart@upi&pn=YumCart&am=${total}&cu=INR`}
                                                                    size={180}
                                                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                                                    viewBox={`0 0 256 256`}
                                                                />
                                                            </div>
                                                        )}

                                                        {upiState !== "verified" && (
                                                            <div className="w-full max-w-xs space-y-3">
                                                                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-900 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
                                                                    <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-xs font-bold text-orange-600 dark:text-orange-400">
                                                                        ID
                                                                    </div>
                                                                    <p className="font-mono text-sm text-gray-600 dark:text-gray-300">yumcart@upi</p>
                                                                </div>
                                                                <button
                                                                    onClick={handleVerifyUpi}
                                                                    disabled={verifyingUpi}
                                                                    className="w-full py-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                                                                >
                                                                    {verifyingUpi ? (
                                                                        <>
                                                                            <Clock className="w-4 h-4 animate-spin" />
                                                                            Verifying...
                                                                        </>
                                                                    ) : (
                                                                        "Simulate Payment"
                                                                    )}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}
                            </div>

                            {/* Wallet & Loyalty Options */}
                            <div className="mt-4 space-y-3">
                                {user.walletBalance > 0 && paymentMethod !== "WALLET" && (
                                    <label className="flex items-center gap-3 p-4 bg-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={useWallet}
                                            onChange={(e) => {
                                                setUseWallet(e.target.checked)
                                                setValidationErrors(prev => ({ ...prev, walletUse: undefined }))
                                            }}
                                            className="w-5 h-5 rounded border-white/20 bg-white/10 text-orange-500 focus:ring-orange-500"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-white">Use Wallet Balance</p>
                                            <p className="text-sm text-gray-400">Available: {formatPrice(user.walletBalance)}</p>
                                            {validationErrors.walletUse && (
                                                <p className="text-xs text-red-400 mt-1">{validationErrors.walletUse}</p>
                                            )}
                                        </div>
                                    </label>
                                )}

                                {user.loyaltyPoints > 0 && (
                                    <label className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl cursor-pointer hover:from-amber-500/20 hover:to-orange-500/20 transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={useLoyaltyPoints}
                                            onChange={(e) => {
                                                setUseLoyaltyPoints(e.target.checked)
                                                setValidationErrors(prev => ({ ...prev, loyalty: undefined }))
                                            }}
                                            className="w-5 h-5 rounded border-amber-400/20 bg-amber-400/10 text-amber-500 focus:ring-amber-500"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-white flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-amber-400" />
                                                Use Loyalty Points
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                {user.loyaltyPoints} points = {formatPrice(loyaltyPointsValue)} off
                                            </p>
                                            {validationErrors.loyalty && (
                                                <p className="text-xs text-red-400 mt-1">{validationErrors.loyalty}</p>
                                            )}
                                        </div>
                                    </label>
                                )}
                            </div>
                        </motion.div>

                        {/* Delivery Instructions */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
                        >
                            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                                <Clock className="w-5 h-5 text-orange-400" />
                                Delivery Instructions
                            </h2>
                            <textarea
                                value={deliveryInstructions}
                                onChange={(e) => setDeliveryInstructions(e.target.value)}
                                placeholder="Add any special instructions for delivery..."
                                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                                rows={3}
                            />
                        </motion.div>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="sticky top-6 bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-6 space-y-4"
                        >
                            <h2 className="text-xl font-bold text-white">Order Summary</h2>

                            {/* Checkout Progress Indicator */}
                            <div className="bg-white/5 rounded-xl p-4 mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Checkout Progress</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                                            initial={{ width: "0%" }}
                                            animate={{ width: selectedAddress && paymentMethod ? "66%" : selectedAddress ? "33%" : "0%" }}
                                            transition={{ duration: 0.3 }}
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-between mt-2 text-xs text-gray-400">
                                    <span className={selectedAddress ? "text-orange-400 font-medium" : ""}>Address</span>
                                    <span className={paymentMethod ? "text-orange-400 font-medium" : ""}>Payment</span>
                                    <span>Review</span>
                                </div>
                            </div>

                            {/* Premium Badge */}
                            {isPremium && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-xl p-4 mb-4"
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <Crown className="w-5 h-5 text-amber-400" />
                                        <p className="font-bold text-white">Premium Benefits</p>
                                    </div>
                                    <p className="text-sm text-gray-300">Free delivery on this order!</p>
                                </motion.div>
                            )}

                            {/* Estimated Delivery Time */}
                            {selectedAddress && cartItems.length > 0 && (() => {
                                const restaurant = cartItems[0]?.menuItem?.restaurant
                                let estimatedMinutes = 30 // Default
                                let distanceKm: number | null = null

                                // Try to calculate actual distance if we have coordinates
                                // Note: Restaurant coordinates would need to be passed from the page component
                                // For now, using default estimate but showing the calculation structure
                                if (selectedAddress.latitude && selectedAddress.longitude) {
                                    // In a real implementation, you'd get restaurant lat/lng from the page props
                                    // For now, estimate based on a typical 5km distance
                                    distanceKm = 5 // Placeholder - would be calculated from restaurant location
                                    estimatedMinutes = estimateDeliveryTime(distanceKm)
                                }

                                return (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-4"
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <Clock className="w-5 h-5 text-blue-400" />
                                            <p className="text-sm font-medium text-white">Estimated Delivery</p>
                                        </div>
                                        <p className="text-2xl font-bold text-blue-400">{estimatedMinutes} minutes</p>
                                        {distanceKm !== null && (
                                            <p className="text-xs text-gray-400 mt-1">Approx. {distanceKm.toFixed(1)} km away</p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-1">Delivery time may vary based on traffic</p>
                                    </motion.div>
                                )
                            })()}

                            {/* Price Breakdown */}
                            <div className="space-y-3 py-4 border-y border-white/10">
                                <div className="flex justify-between text-gray-300">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300">
                                    <span>Delivery Fee</span>
                                    <span className={isPremium ? "line-through text-gray-500" : ""}>
                                        {formatPrice(isPremium ? 40 : deliveryFee)}
                                    </span>
                                </div>
                                {isPremium && deliveryFee === 0 && (
                                    <div className="flex justify-between text-emerald-400 text-sm">
                                        <span>Premium Discount</span>
                                        <span>-{formatPrice(40)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-gray-300">
                                    <span>Packaging</span>
                                    <span>{formatPrice(packagingFee)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300 text-sm">
                                    <span>CGST (9%)</span>
                                    <span>{formatPrice(cgst)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300 text-sm">
                                    <span>SGST (9%)</span>
                                    <span>{formatPrice(sgst)}</span>
                                </div>
                                <div className="flex justify-between text-gray-300 border-t border-white/10 pt-2">
                                    <span>GST (18%)</span>
                                    <span>{formatPrice(tax)}</span>
                                </div>
                                {(loyaltyPointsValue > 0 || walletDeduction > 0 || (isPremium && deliveryFee === 0)) && (
                                    <div className="pt-2 border-t border-white/10">
                                        <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">Savings</p>
                                        {isPremium && deliveryFee === 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex justify-between text-emerald-400 mb-2"
                                            >
                                                <span className="flex items-center gap-1">
                                                    <Crown className="w-3 h-3" />
                                                    Premium Discount
                                                </span>
                                                <span>-{formatPrice(40)}</span>
                                            </motion.div>
                                        )}
                                        {loyaltyPointsValue > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex justify-between text-amber-400 mb-2"
                                            >
                                                <span className="flex items-center gap-1">
                                                    <Sparkles className="w-3 h-3" />
                                                    Loyalty Discount
                                                </span>
                                                <span>-{formatPrice(loyaltyPointsValue)}</span>
                                            </motion.div>
                                        )}
                                        {walletDeduction > 0 && (
                                            <motion.div
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                className="flex justify-between text-blue-400"
                                            >
                                                <span className="flex items-center gap-1">
                                                    <Wallet className="w-3 h-3" />
                                                    Wallet Payment
                                                </span>
                                                <span>-{formatPrice(walletDeduction)}</span>
                                            </motion.div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Total */}
                            <div className="flex justify-between text-xl font-bold text-white pt-2">
                                <span>Total</span>
                                <span>{formatPrice(total)}</span>
                            </div>

                            {/* Validation Messages */}
                            {(validationErrors.minimum || validationErrors.wallet || validationErrors.cart) && (
                                <div className="space-y-2 mb-4">
                                    {validationErrors.minimum && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2"
                                        >
                                            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                            <p className="text-sm text-red-400">{validationErrors.minimum}</p>
                                        </motion.div>
                                    )}
                                    {validationErrors.wallet && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2"
                                        >
                                            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                            <p className="text-sm text-red-400">{validationErrors.wallet}</p>
                                        </motion.div>
                                    )}
                                    {validationErrors.cart && (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2"
                                        >
                                            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                            <p className="text-sm text-red-400">{validationErrors.cart}</p>
                                        </motion.div>
                                    )}
                                </div>
                            )}

                            {/* Place Order Button */}
                            <button
                                onClick={handlePlaceOrder}
                                disabled={isPlacingOrder || cartItems.length === 0 || total < MINIMUM_ORDER_AMOUNT}
                                className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-4 rounded-xl hover:from-orange-600 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30"
                            >
                                {isPlacingOrder ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Placing Order...
                                    </>
                                ) : (
                                    <>
                                        Place Order
                                        <ChevronRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>

                            <p className="text-xs text-gray-400 text-center">
                                By placing this order, you agree to our terms and conditions
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>

            <AddAddressModal
                isOpen={showAddressModal}
                onClose={() => setShowAddressModal(false)}
            />
        </div>
    )
}
