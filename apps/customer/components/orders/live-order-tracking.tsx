"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
    Clock, Phone, MessageSquare, Navigation,
    CheckCircle, Package, Truck, Home, ChefHat,
    RefreshCw, Star
} from "lucide-react"
import MapContainer from "../map-container"
import { Badge } from "@/components/ui/badge"
import { io, type Socket } from "socket.io-client"
import { useSmoothedCoordinates } from "@/lib/use-smoothed-coordinates"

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
        lat?: number
        lng?: number
    }
    deliveryAddress: string
    userLocation?: {
        lat: number
        lng: number
    }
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
    userLocation,
    driver: initialDriver
}: LiveOrderTrackingProps) {
    const [currentStatus, setCurrentStatus] = useState(initialStatus)
    const [driver, setDriver] = useState(initialDriver)
    const [eta, setEta] = useState(estimatedDelivery)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [socketState, setSocketState] = useState<"connecting" | "connected" | "reconnecting" | "disconnected">("disconnected")
    const [lastDriverUpdateAt, setLastDriverUpdateAt] = useState<number | null>(
        initialDriver?.currentLocation ? Date.now() : null
    )
    const [staleClock, setStaleClock] = useState(Date.now())

    const currentStepIndex = statusSteps.findIndex(s => s.key === currentStatus)
    const isDelivered = currentStatus === "DELIVERED"
    const isCancelled = currentStatus === "CANCELLED"
    const isTrackable = ["PICKED_UP", "OUT_FOR_DELIVERY"].includes(currentStatus)
    const trackingSocketUrl = process.env.NEXT_PUBLIC_TRACKING_SOCKET_URL
    const trackingSocketToken = process.env.NEXT_PUBLIC_TRACKING_SOCKET_TOKEN
    const staleThresholdMs = 30_000
    const isStale = isTrackable && !isDelivered && !!lastDriverUpdateAt && staleClock - lastDriverUpdateAt > staleThresholdMs
    const animatedDriverLocation = useSmoothedCoordinates(driver?.currentLocation, {
        durationMs: 1100,
        maxJumpMeters: 300,
    })

    // Poll for updates
    useEffect(() => {
        if (isDelivered || isCancelled) return

        const pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/orders/${orderId}/status`)
                const data = await response.json()

                if (data.status !== currentStatus) {
                    setCurrentStatus(data.status)
                }

                if (data.driver) {
                    setDriver(data.driver)
                    if (data.driver.currentLocation) {
                        setLastDriverUpdateAt(Date.now())
                    }
                }

                if (data.eta) {
                    setEta(data.eta)
                }
            } catch (error) {
                console.error("Error polling status:", error)
            }
        }, 5000) // Poll every 5 seconds for real-time feel

        return () => clearInterval(pollInterval)
    }, [orderId, currentStatus, isDelivered, isCancelled])

    useEffect(() => {
        if (!trackingSocketUrl) return
        if (!isTrackable || isDelivered || isCancelled) return

        const socket: Socket = io(trackingSocketUrl, {
            transports: ["websocket", "polling"],
            withCredentials: false,
            reconnection: true,
            reconnectionAttempts: 8,
            reconnectionDelay: 800,
            reconnectionDelayMax: 5000,
        })

        setSocketState("connecting")

        socket.on("connect", () => {
            setSocketState("connected")
            socket.emit("joinOrderRoom", {
                orderId,
                token: trackingSocketToken,
            })
        })

        socket.on("disconnect", () => {
            setSocketState("disconnected")
        })

        socket.on("connect_error", () => {
            setSocketState("reconnecting")
        })

        socket.io.on("reconnect_attempt", () => {
            setSocketState("reconnecting")
        })

        socket.io.on("reconnect_failed", () => {
            setSocketState("disconnected")
        })

        socket.on("updateCustomerMap", (payload: {
            location?: {
                lat: number
                lng: number
                heading?: number | null
                speed?: number | null
            }
            updatedAt?: string
        }) => {
            if (!payload?.location) return
            setDriver((prev) => {
                if (!prev) return prev
                return {
                    ...prev,
                    currentLocation: {
                        lat: payload.location.lat,
                        lng: payload.location.lng,
                    },
                }
            })
            setLastDriverUpdateAt(Date.now())
        })

        return () => {
            setSocketState("disconnected")
            socket.disconnect()
        }
    }, [trackingSocketToken, trackingSocketUrl, orderId, isTrackable, isDelivered, isCancelled])

    useEffect(() => {
        if (!isTrackable || isDelivered) return
        const timer = window.setInterval(() => {
            setStaleClock(Date.now())
        }, 5000)
        return () => window.clearInterval(timer)
    }, [isTrackable, isDelivered])

    const refreshStatus = async () => {
        setIsRefreshing(true)
        try {
            const response = await fetch(`/api/orders/${orderId}/status`)
            const data = await response.json()
            setCurrentStatus(data.status)
            if (data.driver) {
                setDriver(data.driver)
                if (data.driver.currentLocation) {
                    setLastDriverUpdateAt(Date.now())
                }
            }
            if (data.eta) setEta(data.eta)
        } catch (error) {
            console.error("Error refreshing:", error)
        } finally {
            setIsRefreshing(false)
        }
    }

    return (
        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-140px)] min-h-[600px]">
            {/* Left Panel: Status & Details */}
            <div className="lg:col-span-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                {/* Status Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="premium-card bg-white dark:bg-gray-900 p-6 border border-gray-100 dark:border-gray-800"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase tracking-wide">
                                    {orderId.slice(-8).toUpperCase()}
                                </span>
                                {isTrackable && (
                                    <Badge className="text-[10px] uppercase tracking-wide">
                                        {socketState === "connected"
                                            ? "Live"
                                            : socketState === "reconnecting"
                                                ? "Reconnecting"
                                                : socketState === "connecting"
                                                    ? "Connecting"
                                                    : "Syncing"}
                                    </Badge>
                                )}
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                                {isDelivered ? "Delivered!" : isCancelled ? "Cancelled" : "On the way"}
                            </h2>
                        </div>
                        <button
                            onClick={refreshStatus}
                            disabled={isRefreshing}
                            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        >
                            <RefreshCw className={`w-4 h-4 text-gray-600 dark:text-gray-400 ${isRefreshing ? "animate-spin" : ""}`} />
                        </button>
                    </div>

                    {!isDelivered && !isCancelled && (
                        <div className="mb-6 p-4 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
                            <div className="relative z-10 flex items-center gap-4">
                                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
                                    <Clock className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="text-white/80 text-xs font-bold uppercase tracking-wide">Estimated Arrival</p>
                                    <p className="text-2xl font-black">{eta || "Calculating..."}</p>
                                </div>
                            </div>
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                        </div>
                    )}

                    {isStale && (
                        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
                            Driver location has not updated for over 30 seconds. Tracking may be delayed.
                        </div>
                    )}

                    {/* Timeline */}
                    <div className="space-y-6 relative">
                        <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-gray-100 dark:bg-gray-800" />

                        {statusSteps.map((step, index) => {
                            const isCompleted = index <= currentStepIndex
                            const isCurrent = index === currentStepIndex

                            return (
                                <div key={step.key} className="relative flex gap-4">
                                    <div className={`
                                        relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500
                                        ${isCompleted
                                            ? "bg-green-500 border-green-100 dark:border-green-900/30 text-white"
                                            : isCurrent
                                                ? "bg-orange-500 border-orange-100 dark:border-orange-900/30 text-white shadow-lg shadow-orange-500/30 scale-110"
                                                : "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-300"
                                        }
                                    `}>
                                        <step.icon className="w-4 h-4" />
                                    </div>
                                    <div className={`flex-1 pt-2 transition-opacity duration-300 ${index > currentStepIndex + 1 ? "opacity-40" : "opacity-100"}`}>
                                        <p className={`font-bold ${isCurrent ? "text-orange-600 dark:text-orange-400" : "text-gray-900 dark:text-white"}`}>
                                            {step.label}
                                        </p>
                                        {isCurrent && (
                                            <p className="text-xs text-orange-500 animate-pulse font-medium">In Progress...</p>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </motion.div>

                {/* Driver Card */}
                {driver && !isDelivered && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-6 rounded-2xl"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden border-2 border-white dark:border-gray-600 shadow-md">
                                {driver.photo ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={driver.photo} alt={driver.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 text-gray-500 font-bold text-xl">
                                        {driver.name.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-900 dark:text-white">{driver.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                                        <Star className="w-3 h-3 fill-current" />
                                        {driver.rating}
                                    </span>
                                    <span>•</span>
                                    <span>{driver.vehicleNumber}</span>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <a href={`tel:${driver.phone}`} className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-bold text-sm text-gray-700 dark:text-gray-300">
                                <Phone className="w-4 h-4" />
                                Call
                            </a>
                            <a
                                href={`https://wa.me/${driver.phone}`} // Placeholder link
                                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors font-bold text-sm text-green-700 dark:text-green-400"
                            >
                                <MessageSquare className="w-4 h-4" />
                                Chat
                            </a>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Right Panel: Map */}
            <div className="lg:col-span-2 h-full min-h-[400px] rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl relative overflow-hidden">
                <MapContainer
                    user={userLocation}
                    restaurant={{
                        lat: restaurant.lat || undefined,
                        lng: restaurant.lng || undefined,
                        name: restaurant.name
                    }}
                    driver={animatedDriverLocation || driver?.currentLocation}
                    isOrderActive={!isDelivered && !isCancelled}
                    showEta={isTrackable}
                    showProgress={isTrackable}
                    onEtaTextUpdate={(nextEta) => setEta(nextEta ?? undefined)}
                />

                {/* Floating Map Controls overlay */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                    <div className="bg-white/90 dark:bg-black/80 backdrop-blur-md p-2 rounded-xl shadow-lg border border-white/20">
                        <Navigation className="w-5 h-5 text-gray-700 dark:text-white" />
                    </div>
                </div>
            </div>
        </div>
    )
}
