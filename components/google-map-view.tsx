"use client"

import { useState, useEffect, useRef } from 'react'
import { GoogleMap, Marker, DirectionsRenderer, useJsApiLoader, TrafficLayer, Circle } from '@react-google-maps/api'
import { Loader2, Navigation } from 'lucide-react'
import { updateOrderStatus } from "@/actions/update-order"

// Minimalist Map Style (Silver/Grayscale with Orange accents)
const mapStyles = [
    {
        "featureType": "all",
        "elementType": "geometry",
        "stylers": [{ "color": "#f5f5f5" }]
    },
    {
        "featureType": "all",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#616161" }]
    },
    {
        "featureType": "all",
        "elementType": "labels.text.stroke",
        "stylers": [{ "visibility": "off" }]
    },
    {
        "featureType": "road",
        "elementType": "geometry",
        "stylers": [{ "color": "#ffffff" }]
    },
    {
        "featureType": "road.arterial", // Main roads slightly darker
        "elementType": "geometry.fill",
        "stylers": [{ "color": "#e0e0e0" }]
    },
    {
        "featureType": "water",
        "elementType": "geometry",
        "stylers": [{ "color": "#c9c9c9" }]
    },
    {
        "featureType": "poi",
        "elementType": "geometry.fill",
        "stylers": [{ "color": "#eeeeee" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "geometry.fill",
        "stylers": [{ "color": "#e5e5e5" }]
    }
]

const libraries: ("places" | "geometry")[] = ["geometry"]

interface GoogleMapViewProps {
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
    isOrderActive?: boolean // To trigger simulation
    orderId?: string
    createdAt?: string
    driverLocation?: {
        lat: number
        lng: number
    } | null
    hotspots?: Array<{ lat: number; lng: number; intensity: number }>
}

import { useSmoothPosition } from '@/hooks/use-smooth-position';

export default function GoogleMapView(props: GoogleMapViewProps) {
    const { restaurant, user, isOrderActive = true, orderId, createdAt, driverLocation } = props
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
        libraries
    })

    const [driverPos, setDriverPos] = useState(driverLocation || restaurant)
    // Smoothly animate to the driverPos over 2 seconds (faster than polling to catch up, but smooth)
    const smoothDriverPos = useSmoothPosition(driverPos, 2000)

    const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null)
    const [timeLeft, setTimeLeft] = useState<number | null>(null)

    // Update driver position when real location is available
    useEffect(() => {
        if (driverLocation) {
            setDriverPos(driverLocation)
        }
    }, [driverLocation])

    // Update driver position when real location is available
    useEffect(() => {
        if (driverLocation) {
            setDriverPos(driverLocation)
        }
    }, [driverLocation])

    const mapRef = useRef<google.maps.Map | null>(null)
    const requestRef = useRef<number | null>(null)
    const progressRef = useRef(0) // 0 to 1
    const hasTriggeredRef = useRef(false)

    useEffect(() => {
        if (isLoaded && !directions) {
            const directionsService = new google.maps.DirectionsService()
            directionsService.route({
                origin: restaurant,
                destination: user,
                travelMode: google.maps.TravelMode.DRIVING
            }, (result, status) => {
                if (status === google.maps.DirectionsStatus.OK && result) {
                    setDirections(result)

                    // Parse duration
                    const durationSeconds = result.routes[0].legs[0].duration?.value || 1200 // Default 20 mins

                    // Persistent Timer Logic
                    let remaining = durationSeconds

                    if (orderId) {
                        const storageKey = `delivery_target_${orderId}`
                        const storedTarget = localStorage.getItem(storageKey)
                        const now = Date.now()

                        if (storedTarget) {
                            const targetTime = parseInt(storedTarget)
                            remaining = Math.max(0, Math.floor((targetTime - now) / 1000))
                        } else {
                            // First load: Set target time = Now + Duration
                            // (Or better: CreatedAt + Duration, but simulated driving implies "from now")
                            // Let's stick to "from now" for the simulation start, but persist it.
                            const targetTime = now + (durationSeconds * 1000)
                            localStorage.setItem(storageKey, targetTime.toString())
                        }
                    }

                    setTimeLeft(remaining)
                } else {
                    console.warn(`Directions request failed due to ${status}`)
                }
            })
        }
    }, [isLoaded, restaurant, user, orderId])

    // Countdown Logic
    useEffect(() => {
        if (!isOrderActive || timeLeft === null) return

        if (timeLeft <= 0) {
            if (isOrderActive && orderId && !hasTriggeredRef.current) {
                hasTriggeredRef.current = true
                console.log("Timer expired. Marking as delivered.")
                updateOrderStatus(orderId, "DELIVERED")
            }
            return
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => (prev && prev > 0 ? prev - 1 : 0))
        }, 1000)

        return () => clearInterval(timer)
    }, [isOrderActive, timeLeft, orderId])

    // Real-time Simulation Logic (only if no real driver location)
    useEffect(() => {
        // If we have real driver location, don't simulate
        if (driverLocation) return

        if (!isOrderActive || !directions || !directions.routes[0].overview_path) return

        const path = directions.routes[0].overview_path

        const animate = () => {
            progressRef.current = (progressRef.current + 0.002) % 1 // Loop for demo

            // Calculate current position along the path
            const totalPoints = path.length
            const index = Math.floor(progressRef.current * (totalPoints - 1))
            const point1 = path[index]
            const point2 = path[index + 1]

            if (point1 && point2) {
                // Simple interpolation could go here, but snapping to points is okay for overview path which is dense
                const lat = point1.lat()
                const lng = point1.lng()
                setDriverPos({ lat, lng })
            }

            requestRef.current = requestAnimationFrame(animate)
        }

        requestRef.current = requestAnimationFrame(animate)

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current)
        }
    }, [isOrderActive, directions, driverLocation])

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60)
        const s = seconds % 60
        return `${m}:${s.toString().padStart(2, '0')}`
    }

    if (loadError) return <div className="p-4 bg-red-50 text-red-500 rounded-xl">Error loading maps</div>
    if (!isLoaded) return (
        <div className="h-64 w-full bg-gray-100 flex items-center justify-center rounded-xl text-gray-400">
            <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="text-sm">Connecting to Satellites...</span>
            </div>
        </div>
    )

    return (
        <div className="relative h-full w-full rounded-xl overflow-hidden shadow-inner border border-gray-200 group">
            {/* Map */}
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={restaurant}
                zoom={13}
                options={{
                    styles: mapStyles,
                    disableDefaultUI: true, // Clean look
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false,
                }}
                onLoad={map => { mapRef.current = map }}
            >
                {/* Route Line */}
                {directions && (
                    <DirectionsRenderer
                        directions={directions}
                        options={{
                            suppressMarkers: true,
                            polylineOptions: {
                                strokeColor: "#ea580c", // Orange-600
                                strokeOpacity: 0.8,
                                strokeWeight: 4
                            }
                        }}
                    />
                )}

                {/* Real-time Traffic Layer */}
                <TrafficLayer />

                {/* Heatmap Hotspots */}
                {props.hotspots?.map((spot, i) => (
                    <Circle
                        key={i}
                        center={{ lat: spot.lat, lng: spot.lng }}
                        radius={600}
                        options={{
                            strokeColor: "#ef4444",
                            strokeOpacity: 0,
                            strokeWeight: 0,
                            fillColor: "#ef4444",
                            fillOpacity: 0.3 * spot.intensity,
                        }}
                    />
                ))}

                {/* Restaurant Marker */}
                <Marker
                    position={restaurant}
                    label={{
                        text: "🍳",
                        className: "map-emoji-marker"
                    }}
                />

                {/* User Marker */}
                <Marker
                    position={user}
                    label={{
                        text: "🏠",
                        className: "map-emoji-marker"
                    }}
                />

                {/* Moving Driver Marker */}
                <Marker
                    position={smoothDriverPos}
                    icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 10,
                        fillColor: "#000000",
                        fillOpacity: 1,
                        strokeColor: "#ffffff",
                        strokeWeight: 2,
                    }}
                    label={{
                        text: "🛵",
                        className: "map-driver-marker"
                    }}
                />
            </GoogleMap>

            {/* Overlay Status Card */}
            {/* Overlay Status Card - Removed for Cleaner Driver View (External components handle status) */}
        </div>
    )
}
