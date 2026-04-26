"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

// Dynamic import with no SSR for map
const GoogleMapView = dynamic(() => import("@/components/google-map-view"), {
    loading: () => <div className="h-full w-full bg-gray-100 animate-pulse" />,
    ssr: false
})

interface DriverMapBackgroundProps {
    restaurant?: { lat: number; lng: number; name: string }
    user?: { lat: number; lng: number; address: string }
}

export function DriverMapBackground({ restaurant, user }: DriverMapBackgroundProps) {
    // Default coords (Bangalore center)
    const defaultCenter = { lat: 12.9716, lng: 77.5946, name: "City Center" }

    // State for real-time location
    const [currentLocation, setCurrentLocation] = useState(user || { ...defaultCenter, address: "Locating..." })

    useEffect(() => {
        // If user prop changes (e.g. initial load), update state
        if (user) {
            setCurrentLocation(user)
        }
    }, [user])

    useEffect(() => {
        if (!navigator.geolocation) return

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords
                setCurrentLocation((prev: any) => ({
                    ...prev,
                    lat: latitude,
                    lng: longitude,
                    address: "Current Location"
                }))
            },
            (error) => {
                console.warn("Location tracking error:", error)
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        )

        return () => navigator.geolocation.clearWatch(watchId)
    }, [])

    return (
        <div className="fixed inset-0 z-0 grayscale-[0.3] contrast-[1.1]">
            <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/0 to-white/80 z-10 pointer-events-none" />
            <GoogleMapView
                restaurant={restaurant || defaultCenter}
                user={currentLocation}
                isOrderActive={!!user}
                hotspots={[
                    // Simulated Hotspots near Bangalore Center
                    { lat: 12.9756, lng: 77.6046, intensity: 0.8 },
                    { lat: 12.9656, lng: 77.5846, intensity: 0.6 },
                    { lat: 12.9816, lng: 77.5906, intensity: 0.9 },
                ]}
            // Actually, if we are just tracking, we might not have an active order path.
            // But the map implementation might expect 'user' to be the *target*? 
            // Let's check GoogleMapView. 
            // Assuming 'user' in GoogleMapView usually means 'Customer' or 'Driver'?
            // In 'DriverMapBackground', 'user' seems to be passed as the center point.
            />
        </div>
    )
}
