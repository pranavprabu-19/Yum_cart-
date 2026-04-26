"use client"

import { useLoadScript, GoogleMap, Marker, DirectionsRenderer } from "@react-google-maps/api"
import { useMemo, useState, useEffect, useRef } from "react"
import { useTheme } from "next-themes"
import { Clock, Truck } from "lucide-react"
import { motion } from "framer-motion"
import { calculateDistance } from "@/lib/distance"

const containerStyle = {
    width: "100%",
    height: "100%",
}

const defaultCenter = {
    lat: 13.0827,
    lng: 80.2707,
}

// Dark mode map styles
const darkMapStyle = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
    { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
    { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
]

export default function MapContainer({
    user,
    restaurant,
    driver,
    isOrderActive,
    showEta = false,
    showProgress = false,
    onEtaTextUpdate,
}: {
    user?: { lat?: number, lng?: number, address?: string },
    restaurant?: { lat?: number, lng?: number, name?: string },
    driver?: { lat?: number, lng?: number, name?: string },
    isOrderActive?: boolean
    showEta?: boolean
    showProgress?: boolean
    onEtaTextUpdate?: (etaText: string | null) => void
}) {
    const [eta, setEta] = useState<number | null>(null)
    const [distance, setDistance] = useState<number | null>(null)
    const [progress, setProgress] = useState(0)
    const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null)
    const [routeStatus, setRouteStatus] = useState<"ok" | "error" | "idle">("idle")
    const { theme } = useTheme()
    const lastOriginRef = useRef<{ lat: number, lng: number } | null>(null)
    const lastRequestedAtRef = useRef(0)
    const { isLoaded } = useLoadScript({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    })

    const center = useMemo(() => {
        if (driver?.lat && driver?.lng) return { lat: driver.lat, lng: driver.lng }
        if (restaurant?.lat && restaurant?.lng) return { lat: restaurant.lat, lng: restaurant.lng }
        if (user?.lat && user?.lng) return { lat: user.lat, lng: user.lng }
        return defaultCenter
    }, [user, restaurant, driver])

    const formatTime = (minutes: number) => {
        if (minutes < 60) return `${minutes} min`
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return `${hours}h ${mins}min`
    }

    useEffect(() => {
        if (!isLoaded || !showEta || !user?.lat || !user?.lng) return
        if (typeof google === "undefined" || !google.maps?.DirectionsService) return

        const origin =
            driver?.lat && driver?.lng
                ? { lat: driver.lat, lng: driver.lng }
                : restaurant?.lat && restaurant?.lng
                    ? { lat: restaurant.lat, lng: restaurant.lng }
                    : null

        if (!origin) return

        const now = Date.now()
        const lastOrigin = lastOriginRef.current
        const movedKm = lastOrigin ? calculateDistance(lastOrigin.lat, lastOrigin.lng, origin.lat, origin.lng) : Infinity
        const shouldRecalculate =
            !directions ||
            movedKm >= 0.15 ||
            now - lastRequestedAtRef.current > 20_000

        if (!shouldRecalculate) return

        const service = new google.maps.DirectionsService()
        lastOriginRef.current = origin
        lastRequestedAtRef.current = now

        service.route(
            {
                origin,
                destination: { lat: user.lat, lng: user.lng },
                travelMode: google.maps.TravelMode.DRIVING,
                optimizeWaypoints: false,
            },
            (result, status) => {
                if (status !== google.maps.DirectionsStatus.OK || !result?.routes?.[0]?.legs?.[0]) {
                    setRouteStatus("error")
                    setDirections(null)
                    setEta(null)
                    setDistance(null)
                    onEtaTextUpdate?.(null)
                    return
                }

                const leg = result.routes[0].legs[0]
                const etaMinutes = Math.max(1, Math.round((leg.duration?.value ?? 0) / 60))
                const distanceKm = (leg.distance?.value ?? 0) / 1000

                setDirections(result)
                setRouteStatus("ok")
                setEta(etaMinutes)
                setDistance(distanceKm)
                onEtaTextUpdate?.(formatTime(etaMinutes))

                if (driver?.lat && driver?.lng && restaurant?.lat && restaurant?.lng) {
                    const totalDistance = calculateDistance(restaurant.lat, restaurant.lng, user.lat, user.lng)
                    const progressValue = Math.max(0, Math.min(100, ((totalDistance - distanceKm) / totalDistance) * 100))
                    setProgress(progressValue)
                } else {
                    setProgress(0)
                }
            }
        )
    }, [
        isLoaded,
        showEta,
        user?.lat,
        user?.lng,
        driver?.lat,
        driver?.lng,
        restaurant?.lat,
        restaurant?.lng,
        directions,
        onEtaTextUpdate,
    ])

    const mapOptions = useMemo(() => ({
        disableDefaultUI: true,
        zoomControl: true,
        styles: theme === "dark" ? darkMapStyle : [],
    }), [theme])

    if (!isLoaded) {
        return (
            <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center animate-pulse">
                <p className="text-gray-500 dark:text-gray-400 font-medium">Loading Map...</p>
            </div>
        )
    }

    return (
        <div className="relative w-full h-full overflow-hidden">
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={14}
                options={mapOptions}
            >
                {directions && isOrderActive && (
                    <DirectionsRenderer
                        directions={directions}
                        options={{
                            suppressMarkers: true,
                            polylineOptions: {
                                strokeColor: "#f97316",
                                strokeWeight: 5,
                                strokeOpacity: 0.9,
                            },
                        }}
                    />
                )}

                {user?.lat && user?.lng && (
                    <Marker
                        position={{ lat: user.lat, lng: user.lng }}
                        label={{
                            text: "🏠",
                            fontSize: "20px",
                            fontWeight: "bold"
                        }}
                        title="Your Location"
                    />
                )}
                {restaurant?.lat && restaurant?.lng && (
                    <Marker
                        position={{ lat: restaurant.lat, lng: restaurant.lng }}
                        label={{
                            text: "🏪",
                            fontSize: "20px",
                            fontWeight: "bold"
                        }}
                        title={restaurant.name || "Restaurant"}
                    />
                )}
                {driver?.lat && driver?.lng && (
                    <Marker
                        position={{ lat: driver.lat, lng: driver.lng }}
                        label={{
                            text: "🛵",
                            fontSize: "20px",
                            fontWeight: "bold"
                        }}
                        title={driver.name || "Driver"}
                        animation={typeof google !== "undefined" ? google.maps.Animation.DROP : undefined}
                    />
                )}
            </GoogleMap>

            {/* ETA Overlay */}
            {showEta && eta !== null && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-4 left-4 bg-black/90 backdrop-blur-md rounded-xl p-4 border border-orange-500/30 shadow-xl z-10"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-orange-400" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 uppercase tracking-wide">Estimated Arrival</p>
                            <p className="text-2xl font-bold text-white">{formatTime(eta)}</p>
                            {distance !== null && (
                                <p className="text-xs text-gray-400 mt-0.5">{distance.toFixed(1)} km away</p>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}

            {showEta && routeStatus === "error" && (
                <div className="absolute top-4 left-4 rounded-lg border border-amber-500/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-300 z-10">
                    Route or ETA unavailable right now.
                </div>
            )}

            {/* Delivery Progress */}
            {showProgress && isOrderActive && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-4 left-4 right-4 bg-black/90 backdrop-blur-md rounded-xl p-4 border border-orange-500/30 shadow-xl z-10"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Truck className="w-4 h-4 text-orange-400" />
                            <p className="text-sm font-medium text-white">Delivery Progress</p>
                        </div>
                        <p className="text-sm font-bold text-orange-400">{Math.round(progress)}%</p>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                            initial={{ width: "0%" }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </motion.div>
            )}
        </div>
    )
}
