"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Clock, MapPin, Phone, MessageSquare, Navigation,
    CheckCircle, Package, Truck, Home, ChefHat, Loader2,
    RefreshCw, Star, AlertCircle
} from "lucide-react"
import { formatPrice } from "@/lib/utils"

interface OrderStatus {
    status: string
    timestamp: Date | string
    description: string
}

interface Driver {
    id: string
    name: string
    phone: string
    photo?: string
    rating: number
    vehicleNumber?: string
    currentLocation?: {
        lat: number
        lng: number
    }
}

interface LiveOrderTrackingProps {
    orderId: string
    initialStatus: string
    estimatedDelivery?: string
    restaurant: {
        name: string
        address: string
        phone?: string
    }
    deliveryAddress: string
    driver?: Driver | null
}

const statusSteps = [
    { key: "PENDING", label: "Order Placed", icon: Package, color: "orange" },
    { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle, color: "blue" },
    { key: "PREPARING", label: "Preparing", icon: ChefHat, color: "purple" },
    { key: "READY", label: "Ready for Pickup", icon: Package, color: "indigo" },
    { key: "PICKED_UP", label: "Out for Delivery", icon: Truck, color: "cyan" },
    { key: "DELIVERED", label: "Delivered", icon: Home, color: "green" }
]

export function LiveOrderTracking({
    orderId,
    initialStatus,
    estimatedDelivery,
    restaurant,
    deliveryAddress,
    driver: initialDriver
}: LiveOrderTrackingProps) {
    const [currentStatus, setCurrentStatus] = useState(initialStatus)
    const [driver, setDriver] = useState(initialDriver)
    const [eta, setEta] = useState(estimatedDelivery)
    const [statusHistory, setStatusHistory] = useState<OrderStatus[]>([])
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [lastUpdated, setLastUpdated] = useState(new Date())

    const currentStepIndex = statusSteps.findIndex(s => s.status === currentStatus)
    const isDelivered = currentStatus === "DELIVERED"
    const isCancelled = currentStatus === "CANCELLED"

    // Poll for updates
    useEffect(() => {
        if (isDelivered || isCancelled) return

        const pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/orders/${orderId}/status`)
                const data = await response.json()
                
                if (data.status !== currentStatus) {
                    setCurrentStatus(data.status)
                    setStatusHistory(prev => [...prev, {
                        status: data.status,
                        timestamp: new Date(),
                        description: data.description || ""
                    }])
                }
                
                if (data.driver) {
                    setDriver(data.driver)
                }
                
                if (data.eta) {
                    setEta(data.eta)
                }
                
                setLastUpdated(new Date())
            } catch (error) {
                console.error("Error polling status:", error)
            }
        }, 15000) // Poll every 15 seconds

        return () => clearInterval(pollInterval)
    }, [orderId, currentStatus, isDelivered, isCancelled])

    const refreshStatus = async () => {
        setIsRefreshing(true)
        try {
            const response = await fetch(`/api/orders/${orderId}/status`)
            const data = await response.json()
            setCurrentStatus(data.status)
            if (data.driver) setDriver(data.driver)
            if (data.eta) setEta(data.eta)
            setLastUpdated(new Date())
        } catch (error) {
            console.error("Error refreshing:", error)
        } finally {
            setIsRefreshing(false)
        }
    }

    const getStepStatus = (index: number) => {
        const currentIdx = statusSteps.findIndex(s => s.key === currentStatus)
        if (index < currentIdx) return "completed"
        if (index === currentIdx) return "current"
        return "upcoming"
    }

    return (
        <div className="space-y-6">
            {/* Status Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold mb-1">
                            {isDelivered ? "Order Delivered! 🎉" : 
                             isCancelled ? "Order Cancelled" :
                             statusSteps.find(s => s.key === currentStatus)?.label || "Processing"}
                        </h2>
                        <p className="text-white/80 text-sm">
                            Order #{orderId.slice(-8).toUpperCase()}
                        </p>
                    </div>
                    <button
                        onClick={refreshStatus}
                        disabled={isRefreshing}
                        className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                    >
                        <RefreshCw className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`} />
                    </button>
                </div>

                {/* ETA */}
                {!isDelivered && !isCancelled && eta && (
                    <div className="flex items-center gap-2 bg-white/20 rounded-xl px-4 py-3">
                        <Clock className="w-5 h-5" />
                        <div>
                            <p className="text-sm font-medium">Estimated Delivery</p>
                            <p className="text-lg font-bold">{eta}</p>
                        </div>
                    </div>
                )}

                <p className="text-xs text-white/60 mt-3">
                    Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
            </div>

            {/* Progress Steps */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
                <div className="relative">
                    {statusSteps.map((step, index) => {
                        const status = getStepStatus(index)
                        const StepIcon = step.icon

                        return (
                            <div key={step.key} className="flex items-start gap-4 mb-6 last:mb-0">
                                {/* Icon & Line */}
                                <div className="relative flex flex-col items-center">
                                    <motion.div
                                        initial={{ scale: 0.8 }}
                                        animate={{ 
                                            scale: status === "current" ? [1, 1.1, 1] : 1,
                                        }}
                                        transition={{ 
                                            duration: 1.5, 
                                            repeat: status === "current" ? Infinity : 0 
                                        }}
                                        className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ${
                                            status === "completed" 
                                                ? "bg-emerald-500 text-white" 
                                                : status === "current"
                                                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                                                    : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                                        }`}
                                    >
                                        {status === "completed" ? (
                                            <CheckCircle className="w-6 h-6" />
                                        ) : status === "current" ? (
                                            <Loader2 className="w-6 h-6 animate-spin" />
                                        ) : (
                                            <StepIcon className="w-6 h-6" />
                                        )}
                                    </motion.div>
                                    
                                    {/* Connecting Line */}
                                    {index < statusSteps.length - 1 && (
                                        <div className={`w-0.5 h-12 ${
                                            status === "completed" 
                                                ? "bg-emerald-500" 
                                                : "bg-gray-200 dark:bg-gray-700"
                                        }`} />
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 pt-2">
                                    <h4 className={`font-bold ${
                                        status === "upcoming" 
                                            ? "text-gray-400" 
                                            : "text-gray-900 dark:text-white"
                                    }`}>
                                        {step.label}
                                    </h4>
                                    {status === "current" && (
                                        <p className="text-sm text-orange-500 mt-1">In progress...</p>
                                    )}
                                    {status === "completed" && (
                                        <p className="text-sm text-gray-400 mt-1">Completed</p>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Driver Card */}
            {driver && !isDelivered && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                >
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Your Delivery Partner</h3>
                    
                    <div className="flex items-center gap-4">
                        {/* Driver Photo */}
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-2xl font-bold text-white">
                            {driver.photo ? (
                                <img src={driver.photo} alt={driver.name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                                driver.name.charAt(0)
                            )}
                        </div>

                        <div className="flex-1">
                            <h4 className="font-bold text-gray-900 dark:text-white">{driver.name}</h4>
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span>{driver.rating.toFixed(1)}</span>
                            </div>
                            {driver.vehicleNumber && (
                                <p className="text-sm text-gray-400 mt-1">{driver.vehicleNumber}</p>
                            )}
                        </div>

                        {/* Contact Buttons */}
                        <div className="flex gap-2">
                            <a
                                href={`tel:${driver.phone}`}
                                className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors"
                            >
                                <Phone className="w-5 h-5" />
                            </a>
                            <a
                                href={`https://wa.me/${driver.phone.replace(/\D/g, "")}?text=Hi, I'm tracking my YumCart order ${orderId.slice(-8)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                            >
                                <MessageSquare className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Addresses */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 space-y-4">
                {/* Restaurant */}
                <div className="flex gap-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold">Pickup From</p>
                        <p className="font-bold text-gray-900 dark:text-white">{restaurant.name}</p>
                        <p className="text-sm text-gray-500">{restaurant.address}</p>
                    </div>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-2 pl-5">
                    <div className="w-0.5 h-8 bg-gray-200 dark:bg-gray-700" />
                </div>

                {/* Delivery */}
                <div className="flex gap-4">
                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 uppercase font-bold">Deliver To</p>
                        <p className="font-bold text-gray-900 dark:text-white">Your Location</p>
                        <p className="text-sm text-gray-500">{deliveryAddress}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
