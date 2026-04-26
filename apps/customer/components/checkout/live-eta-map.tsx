"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { Clock, MapPin, Navigation } from "lucide-react"
import MapContainer from "../map-container"
import { calculateDistance, estimateDeliveryTime } from "@/lib/distance"

interface LiveEtaMapProps {
    restaurant: {
        lat: number
        lng: number
        name: string
    }
    user: {
        lat: number
        lng: number
        address: string
    }
    driver?: {
        lat: number
        lng: number
        name?: string
    } | null
    orderId?: string
    isActive?: boolean
}

export default function LiveEtaMap({
    restaurant,
    user,
    driver,
    orderId,
    isActive = false
}: LiveEtaMapProps) {
    const [eta, setEta] = useState<number | null>(null)
    const [distance, setDistance] = useState<number | null>(null)

    // Calculate distance and ETA
    useEffect(() => {
        if (driver?.lat && driver?.lng) {
            // Driver is on the way - calculate distance from driver to user
            const dist = calculateDistance(driver.lat, driver.lng, user.lat, user.lng)
            const estimatedTime = estimateDeliveryTime(dist)
            setDistance(dist)
            setEta(estimatedTime)
        } else if (restaurant?.lat && restaurant?.lng) {
            // Driver hasn't picked up yet - calculate distance from restaurant to user
            const dist = calculateDistance(restaurant.lat, restaurant.lng, user.lat, user.lng)
            const estimatedTime = estimateDeliveryTime(dist) + 15 // Add prep time
            setDistance(dist)
            setEta(estimatedTime)
        }
    }, [driver, restaurant, user])

    // Poll for driver location updates if order is active
    useEffect(() => {
        if (!isActive || !orderId) return

        const pollDriverLocation = async () => {
            try {
                const response = await fetch(`/api/driver/location?orderId=${orderId}`)
                if (response.ok) {
                    const data = await response.json()
                    if (data.driver?.lat && data.driver?.lng) {
                        const dist = calculateDistance(data.driver.lat, data.driver.lng, user.lat, user.lng)
                        const estimatedTime = estimateDeliveryTime(dist)
                        setDistance(dist)
                        setEta(estimatedTime)
                    }
                }
            } catch (error) {
                console.warn("Failed to fetch driver location:", error)
            }
        }

        // Poll every 5 seconds
        const interval = setInterval(pollDriverLocation, 5000)
        pollDriverLocation() // Initial fetch

        return () => clearInterval(interval)
    }, [isActive, orderId, user])

    const formatTime = (minutes: number) => {
        if (minutes < 60) {
            return `${minutes} min`
        }
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return `${hours}h ${mins}min`
    }

    return (
        <div className="relative w-full h-full rounded-2xl overflow-hidden">
            {/* Map */}
            <MapContainer
                restaurant={restaurant}
                user={user}
                driver={driver || undefined}
                isOrderActive={isActive}
            />

            {/* ETA Overlay */}
            {eta !== null && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-4 left-4 bg-black/80 backdrop-blur-md rounded-xl p-4 border border-white/20 shadow-xl"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-orange-400" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wide">Estimated Arrival</p>
                            <p className="text-2xl font-bold text-white">{formatTime(eta)}</p>
                            {distance !== null && (
                                <p className="text-xs text-gray-400">{distance.toFixed(1)} km away</p>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Map Controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-black/80 backdrop-blur-md p-3 rounded-xl border border-white/20 shadow-lg hover:bg-black/90 transition-colors"
                    onClick={() => {
                        // Center on driver if available, else restaurant
                        // This would need to be implemented with map ref
                    }}
                >
                    <Navigation className="w-5 h-5 text-white" />
                </motion.button>
            </div>
        </div>
    )
}
