"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const GoogleMapView = dynamic(() => import("./google-map-view"), {
    loading: () => (
        <div className="h-full w-full bg-gray-100 flex items-center justify-center text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    ),
    ssr: false
})

interface LiveTrackingMapProps {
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
    orderId: string
    createdAt?: string
}

export default function LiveTrackingMap({ restaurant, user, orderId, createdAt }: LiveTrackingMapProps) {
    const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null)

    // Poll for driver location every 5 seconds
    useEffect(() => {
        if (!orderId) return

        const fetchDriverLocation = async () => {
            try {
                const response = await fetch(`/api/driver/location?orderId=${orderId}`)
                if (response.ok) {
                    const data = await response.json()
                    if (data.driver?.lat && data.driver?.lng) {
                        setDriverLocation({
                            lat: data.driver.lat,
                            lng: data.driver.lng
                        })
                    }
                }
            } catch (error) {
                console.warn("Failed to fetch driver location:", error)
            }
        }

        // Fetch immediately
        fetchDriverLocation()

        // Then poll every 5 seconds
        const interval = setInterval(fetchDriverLocation, 5000)

        return () => clearInterval(interval)
    }, [orderId])

    return (
        <GoogleMapView
            restaurant={restaurant}
            user={user}
            isOrderActive={true}
            orderId={orderId}
            createdAt={createdAt}
            driverLocation={driverLocation}
        />
    )
}
