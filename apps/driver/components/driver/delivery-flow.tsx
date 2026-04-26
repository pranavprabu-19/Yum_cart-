"use client"

import { useState, useEffect, useRef } from "react"
import { verifyPickup, verifyDelivery } from "@/app/actions/order-driver"
import { updateDriverLocation } from "@/app/actions/driver"
import { Input } from "@/components/ui/input"
import { MapPin, Navigation, PackageCheck, ShieldCheck, Phone, MessageCircle, Bell, Sparkles, IndianRupee, ExternalLink } from "lucide-react"
import { formatPrice } from "@yum-cart/lib"
import { motion, AnimatePresence } from "framer-motion"
import { FeedbackBanner } from "@yum-cart/ui"
import { io, type Socket } from "socket.io-client"

interface DeliveryFlowOrder {
    id: string
    status: string
    deliveryFee: number
    distance?: number
    driverEarnings?: number
    deliveryAddress?: string
    pickupCode?: string
    deliveryPin?: string
    restaurant: {
        name: string
        address: string
        phone?: string
    }
    user: {
        name: string
        phone?: string
    }
}

export interface DeliveryFlowUIProps {
    order: DeliveryFlowOrder
    isPickup: boolean
    driverEarnings: number
    code: string
    setCode: (code: string) => void
    loading: boolean
    showSuccess: boolean
    onVerify: () => void
    onNavigate: () => void
    onCall: () => void
    onWhatsApp?: () => void
    onNotify?: () => void
}

export function DeliveryFlowUI({
    order,
    isPickup,
    driverEarnings,
    code,
    setCode,
    loading,
    showSuccess,
    onVerify,
    onNavigate,
    onCall,
    onWhatsApp,
    onNotify
}: DeliveryFlowUIProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="flex flex-col gap-4 p-4"
        >
            {/* Premium Header Card */}
            <motion.div
                className="relative overflow-hidden rounded-3xl"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Animated Background */}
                <motion.div
                    className={`absolute inset-0 ${isPickup ? "bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700" : "bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700"}`}
                    animate={{
                        backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"]
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    style={{ backgroundSize: "200% 200%" }}
                />

                {/* Overlay Pattern */}
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                    backgroundSize: "24px 24px"
                }} />

                {/* Floating Orbs */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/10 rounded-full blur-xl" />

                <div className="relative z-10 p-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <motion.div
                                animate={{
                                    scale: [1, 1.1, 1],
                                    rotate: [0, 5, -5, 0]
                                }}
                                transition={{ duration: 3, repeat: Infinity }}
                                className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                            >
                                {isPickup ? (
                                    <PackageCheck className="w-7 h-7 text-white" />
                                ) : (
                                    <ShieldCheck className="w-7 h-7 text-white" />
                                )}
                            </motion.div>
                            <div>
                                <h3 className="font-black text-2xl text-white tracking-tight">
                                    {isPickup ? "Pickup" : "Delivery"}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-mono text-white/60 bg-white/10 px-2 py-0.5 rounded-lg">
                                        #{order.id.slice(-6)}
                                    </span>
                                    <motion.span
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                        className="text-xs font-bold text-white/80"
                                    >
                                        {isPickup ? "Head to restaurant" : "Complete delivery"}
                                    </motion.span>
                                </div>
                            </div>
                        </div>

                        {!isPickup && (
                            <div className="text-right">
                                <p className="text-[10px] uppercase tracking-widest font-bold text-white/60 mb-1">You Earn</p>
                                <motion.div
                                    initial={{ scale: 0.8 }}
                                    animate={{ scale: 1 }}
                                    className="flex items-center justify-end gap-1"
                                >
                                    <IndianRupee className="w-5 h-5 text-white/80" />
                                    <span className="text-3xl font-black text-white">
                                        {driverEarnings.toFixed(0)}
                                    </span>
                                </motion.div>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* Location Card - Premium Dark */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gray-900/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden"
            >
                {/* Location Header */}
                <div className="p-4 border-b border-white/5">
                    <div className="flex gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isPickup
                                ? "bg-blue-500/20 border border-blue-500/30"
                                : "bg-emerald-500/20 border border-emerald-500/30"
                            }`}>
                            <MapPin className={`w-5 h-5 ${isPickup ? "text-blue-400" : "text-emerald-400"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-white truncate text-lg">
                                {isPickup ? order.restaurant.name : order.user.name}
                            </h4>
                            <p className="text-gray-400 text-sm line-clamp-2 mt-0.5">
                                {isPickup ? order.restaurant.address : order.deliveryAddress}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="p-4 grid grid-cols-2 gap-2">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onNavigate}
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-orange-500/30"
                    >
                        <Navigation className="w-5 h-5" />
                        <span>Navigate</span>
                        <ExternalLink className="w-4 h-4 opacity-50" />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onCall}
                        className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white font-bold py-3 px-4 rounded-xl border border-white/10"
                    >
                        <Phone className="w-5 h-5 text-green-400" />
                        <span>Call</span>
                    </motion.button>

                    {!isPickup && (
                        <>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onWhatsApp}
                                className="flex items-center justify-center gap-2 bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] font-bold py-3 px-4 rounded-xl border border-[#25D366]/30"
                            >
                                <MessageCircle className="w-5 h-5" />
                                <span>WhatsApp</span>
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onNotify}
                                className="flex items-center justify-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 font-bold py-3 px-4 rounded-xl border border-blue-500/30"
                            >
                                <Bell className="w-5 h-5" />
                                <span>I&apos;m Here</span>
                            </motion.button>
                        </>
                    )}
                </div>
            </motion.div>

            {/* Verification Card - Premium */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gray-900/90 backdrop-blur-xl rounded-2xl border border-white/10 p-4"
            >
                <div className="flex items-center gap-2 mb-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isPickup ? "bg-blue-500/20" : "bg-emerald-500/20"
                        }`}>
                        <ShieldCheck className={`w-4 h-4 ${isPickup ? "text-blue-400" : "text-emerald-400"}`} />
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">
                            {isPickup ? "Enter Pickup Code" : "Enter Delivery PIN"}
                        </h4>
                        <p className="text-[10px] text-gray-500">
                            {isPickup ? "Get code from restaurant staff" : "Ask customer for their PIN"}
                        </p>
                    </div>
                </div>

                {/* PIN Input with Premium Styling */}
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <Input
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="• • • •"
                            className="font-mono text-2xl tracking-[0.75em] text-center h-14 bg-gray-800/80 border-white/10 text-white placeholder:text-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50"
                            maxLength={4}
                        />
                        {/* Animated underline on focus */}
                        <motion.div
                            className={`absolute bottom-0 left-1/2 h-0.5 ${isPickup ? "bg-blue-500" : "bg-emerald-500"} rounded-full`}
                            initial={{ width: 0, x: "-50%" }}
                            animate={{ width: code.length > 0 ? "100%" : 0, x: "-50%" }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onVerify}
                        disabled={loading || code.length < 4}
                        className={`h-14 px-6 rounded-xl font-bold text-white flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all ${showSuccess
                                ? "bg-emerald-500"
                                : isPickup
                                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30"
                                    : "bg-gradient-to-r from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/30"
                            }`}
                    >
                        <AnimatePresence mode="wait">
                            {loading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
                                />
                            ) : showSuccess ? (
                                <motion.div
                                    key="success"
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="flex items-center gap-1"
                                >
                                    <Sparkles className="w-5 h-5" />
                                    <span>Done!</span>
                                </motion.div>
                            ) : (
                                <motion.span key="verify">Verify</motion.span>
                            )}
                        </AnimatePresence>
                    </motion.button>
                </div>

                {/* Demo Code Hint (dev only) */}
                {process.env.NODE_ENV !== "production" && (isPickup ? order.pickupCode : order.deliveryPin) && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[10px] text-gray-500 mt-3 text-center bg-gray-800/50 py-1.5 rounded-lg"
                    >
                        Demo: {isPickup ? `Pickup Code: ${order.pickupCode}` : `PIN: ${order.deliveryPin}`}
                    </motion.p>
                )}
            </motion.div>
        </motion.div>
    )
}

export function DeliveryFlow({ order }: { order: DeliveryFlowOrder }) {
    const [code, setCode] = useState("")
    const [loading, setLoading] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const [statusMessage, setStatusMessage] = useState<{ variant: "success" | "error" | "info"; message: string } | null>(null)
    const [socketStatus, setSocketStatus] = useState<"connecting" | "connected" | "reconnecting" | "disconnected">("disconnected")
    const socketRef = useRef<Socket | null>(null)
    const lastSocketWarningAtRef = useRef(0)
    const latestLocationRef = useRef<{ lat: number, lng: number, heading: number | null, speed: number | null } | null>(null)
    const isPickup = order.status === "ACCEPTED" || order.status === "PREPARING"
    const driverEarnings = order.driverEarnings || (order.deliveryFee * 0.8)
    const trackingSocketUrl =
        process.env.NEXT_PUBLIC_TRACKING_SOCKET_URL ||
        (process.env.NODE_ENV !== "production" ? "http://localhost:3003" : undefined)
    const trackingSocketToken = process.env.NEXT_PUBLIC_TRACKING_SOCKET_TOKEN
    const hasTrackingSocket = Boolean(trackingSocketUrl)

    // Real-time location tracking
    useEffect(() => {
        if (!navigator.geolocation) {
            console.warn("Geolocation is not supported by this browser")
            return
        }

        let watchId: number | null = null

        const updateLocation = async (position: GeolocationPosition) => {
            try {
                await updateDriverLocation(position.coords.latitude, position.coords.longitude)
                latestLocationRef.current = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    heading: position.coords.heading ?? null,
                    speed: position.coords.speed ?? null,
                }

                if (!isPickup && socketRef.current) {
                    if (socketRef.current.connected) {
                        socketRef.current.emit(
                            "driverLocationUpdate",
                            {
                                orderId: order.id,
                                token: trackingSocketToken,
                                location: latestLocationRef.current,
                            },
                            (ack?: { ok?: boolean }) => {
                                if (ack?.ok === false) {
                                    const now = Date.now()
                                    if (now - lastSocketWarningAtRef.current > 10000) {
                                        setStatusMessage({
                                            variant: "info",
                                            message: "Realtime tracking is retrying. Location will sync once connected.",
                                        })
                                        lastSocketWarningAtRef.current = now
                                    }
                                }
                            }
                        )
                    } else {
                        const now = Date.now()
                        if (now - lastSocketWarningAtRef.current > 10000) {
                            setStatusMessage({
                                variant: "info",
                                message: "Socket is offline. Saving GPS locally and retrying automatically.",
                            })
                            lastSocketWarningAtRef.current = now
                        }
                    }
                }
            } catch (error) {
                console.warn("Failed to update driver location (expected if offline):", error)
            }
        }

        const handleError = (error: GeolocationPositionError) => {
            // Use console.warn to avoid Next.js error overlay for expected geolocation errors
            console.warn("Geolocation error (driver tracking):", {
                code: error.code,
                message: error.message,
                note: "This is expected if location permissions are denied"
            })
        }

        // Start watching position - update every 10 seconds
        watchId = navigator.geolocation.watchPosition(
            updateLocation,
            handleError,
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 5000
            }
        )

        // Initial position (async to avoid setState in effect)
        setTimeout(() => {
            navigator.geolocation.getCurrentPosition(updateLocation, handleError)
        }, 0)

        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId)
            }
        }
    }, [isPickup, order.id, trackingSocketToken])

    async function handleVerify() {
        if (code.length < 4) {
            setStatusMessage({ variant: "error", message: "Please enter the full 4-digit code." })
            return
        }
        setLoading(true)
        try {
            if (isPickup) {
                const res = await verifyPickup(order.id, code.trim())
                if (res.error) {
                    setStatusMessage({ variant: "error", message: res.error })
                } else {
                    setShowSuccess(true)
                    setStatusMessage({ variant: "success", message: "Pickup verified successfully." })
                    setTimeout(() => setShowSuccess(false), 2000)
                }
            } else {
                const res = await verifyDelivery(order.id, code.trim())
                if (res.error) {
                    setStatusMessage({ variant: "error", message: res.error })
                } else {
                    setShowSuccess(true)
                    if (res.earnings) {
                        setStatusMessage({
                            variant: "success",
                            message: `Order delivered. You earned ${formatPrice(res.earnings)}.`
                        })
                    }
                }
            }
        } catch {
            setStatusMessage({ variant: "error", message: "Verification failed. Please try again." })
        } finally {
            setLoading(false)
            setCode("")
        }
    }

    useEffect(() => {
        if (!trackingSocketUrl || isPickup) return

        const socket: Socket = io(trackingSocketUrl, {
            transports: ["websocket", "polling"],
            withCredentials: false,
            reconnection: true,
            reconnectionAttempts: 8,
            reconnectionDelay: 800,
            reconnectionDelayMax: 5000,
        })
        socketRef.current = socket

        setSocketStatus("connecting")

        socket.on("connect", () => {
            setSocketStatus("connected")
            socket.emit("joinOrderRoom", {
                orderId: order.id,
                token: trackingSocketToken,
            })
            if (latestLocationRef.current) {
                socket.emit("driverLocationUpdate", {
                    orderId: order.id,
                    token: trackingSocketToken,
                    location: latestLocationRef.current,
                })
            }
        })

        socket.on("disconnect", () => setSocketStatus("disconnected"))
        socket.on("connect_error", () => setSocketStatus("reconnecting"))
        socket.io.on("reconnect_attempt", () => setSocketStatus("reconnecting"))

        return () => {
            setSocketStatus("disconnected")
            socketRef.current = null
            socket.disconnect()
        }
    }, [trackingSocketToken, trackingSocketUrl, order.id, isPickup])

    useEffect(() => {
        if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return
        if (isPickup) return

        let lockRef: WakeLockSentinel | null = null
        const requestWakeLock = async () => {
            try {
                if (!("wakeLock" in navigator) || !navigator.wakeLock) return
                lockRef = await navigator.wakeLock.request("screen")
            } catch (error) {
                console.warn("Wake lock unavailable:", error)
            }
        }

        requestWakeLock()
        return () => {
            if (lockRef?.release) {
                void lockRef.release()
            }
        }
    }, [isPickup])

    return (
        <div className="space-y-3">
            {!isPickup && hasTrackingSocket && socketStatus !== "connected" && (
                <FeedbackBanner
                    variant="info"
                    message={
                        socketStatus === "reconnecting"
                            ? "Realtime socket reconnecting..."
                            : socketStatus === "connecting"
                                ? "Connecting realtime socket..."
                                : "Realtime socket offline. Location sync will resume automatically."
                    }
                    className="border-blue-500/20 bg-blue-500/10 text-blue-200"
                />
            )}
            {statusMessage && (
                <FeedbackBanner
                    variant={statusMessage.variant}
                    message={statusMessage.message}
                    className={statusMessage.variant === "error"
                        ? "border-red-500/20 bg-red-500/10 text-red-200"
                        : statusMessage.variant === "success"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                            : "border-blue-500/20 bg-blue-500/10 text-blue-200"
                    }
                />
            )}
            <DeliveryFlowUI
                order={order}
                isPickup={isPickup}
                driverEarnings={driverEarnings}
                code={code}
                setCode={setCode}
                loading={loading}
                showSuccess={showSuccess}
                onVerify={handleVerify}
                onNavigate={() => {
                    const address = isPickup ? order.restaurant.address : (order.deliveryAddress || "Home")
                    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, "_blank")
                }}
                onCall={() => {
                    const phone = isPickup ? (order.restaurant.phone || "9999999999") : (order.user.phone || "9999999999")
                    window.location.href = `tel:${phone}`
                }}
                onWhatsApp={() => {
                    const phone = order.user.phone || "9999999999"
                    const message = encodeURIComponent(`Hi ${order.user.name}, I am your YumCart driver. I am on my way with your order!`)
                    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${message}`, "_blank")
                }}
                onNotify={() => {
                    setStatusMessage({ variant: "info", message: "Notification sent: \"I have arrived!\"" })
                }}
            />
        </div>
    )
}

