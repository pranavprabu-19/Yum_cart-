"use client"

import { useLoadScript, GoogleMap, Marker } from "@react-google-maps/api"
import { useMemo } from "react"

const containerStyle = {
    width: "100%",
    height: "100%",
}

const defaultCenter = {
    lat: 13.0827,
    lng: 80.2707,
}

// Map styles to match the dark theme - Simplified/Clean
const mapStyles = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }],
    },
    {
        featureType: "poi",
        elementType: "geometry",
        stylers: [{ color: "#263c3f" }],
    },
    {
        featureType: "transit",
        elementType: "labels",
        stylers: [{ visibility: "off" }],
    },
    {
        featureType: "road",
        elementType: "geometry",
        stylers: [{ color: "#38414e" }],
    },
    {
        featureType: "road",
        elementType: "geometry.stroke",
        stylers: [{ color: "#212a37" }],
    },
    {
        featureType: "road",
        elementType: "labels.text.fill",
        stylers: [{ color: "#9ca5b3" }],
    },
    {
        featureType: "road.highway",
        elementType: "geometry",
        stylers: [{ color: "#746855" }],
    },
    {
        featureType: "road.highway",
        elementType: "geometry.stroke",
        stylers: [{ color: "#1f2835" }],
    },
    {
        featureType: "road.highway",
        elementType: "labels.text.fill",
        stylers: [{ color: "#f3d19c" }],
    },
    {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#17263c" }],
    },
    {
        featureType: "water",
        elementType: "labels.text.fill",
        stylers: [{ color: "#515c6d" }],
    },
    {
        featureType: "water",
        elementType: "labels.text.stroke",
        stylers: [{ color: "#17263c" }],
    },
]

export default function GoogleMapView({
    user,
    restaurant,
    hotspots,
    orders
}: {
    user?: { lat: number; lng: number },
    restaurant?: { lat: number; lng: number },
    hotspots?: any[],
    orders?: any[]
}) {
    const { isLoaded } = useLoadScript({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    })

    // Center map on user or default
    const center = useMemo(() => {
        if (user?.lat && user?.lng) return { lat: user.lat, lng: user.lng }
        if (restaurant?.lat && restaurant?.lng) return { lat: restaurant.lat, lng: restaurant.lng }
        return defaultCenter
    }, [user, restaurant])

    const options = useMemo(
        () => ({
            styles: mapStyles,
            disableDefaultUI: true,
            zoomControl: false,
        }),
        []
    )

    if (!isLoaded) {
        return (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center animate-pulse">
                <p className="text-gray-500">Loading Map...</p>
            </div>
        )
    }

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={14}
            options={options}
        >
            {/* Driver/User Location */}
            {user?.lat && user?.lng && (
                <Marker
                    position={{ lat: user.lat, lng: user.lng }}
                    icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 8,
                        fillColor: "#4285F4",
                        fillOpacity: 1,
                        strokeColor: "white",
                        strokeWeight: 2,
                    }}
                />
            )}

            {/* Restaurant Location */}
            {restaurant?.lat && restaurant?.lng && (
                <Marker
                    position={{ lat: restaurant.lat, lng: restaurant.lng }}
                />
            )}

            {/* Hotspots */}
            {hotspots?.map((spot, i) => (
                <Marker
                    key={i}
                    position={{ lat: spot.lat, lng: spot.lng }}
                    icon={{
                        path: google.maps.SymbolPath.CIRCLE,
                        scale: 10 * (spot.intensity || 0.5),
                        fillColor: "#f97316", // Orange
                        fillOpacity: 0.3,
                        strokeWeight: 0,
                    }}
                />
            ))}

            {/* Orders */}
            {orders?.map((order, i) => {
                if (!order.restaurant?.latitude || !order.restaurant?.longitude) return null;
                return (
                    <Marker
                        key={`order-${i}`}
                        position={{ lat: order.restaurant.latitude, lng: order.restaurant.longitude }}
                        icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 8,
                            fillColor: "#f97316", // Orange
                            fillOpacity: 1,
                            strokeColor: "white",
                            strokeWeight: 2,
                        }}
                    />
                )
            })}
        </GoogleMap>
    )
}
