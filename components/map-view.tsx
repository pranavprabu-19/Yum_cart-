"use client"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { useEffect } from "react"

// Fix for default markers in Next.js
// We use a robust way to ensure icons load, often standard leaflet icons break in webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});


// Custom colored icons using a reliable CDNs or Filters
// Since we want specific colors (Orange for restaurant, Blue for user), let's use a hue-rotation style or just standard icons for now
// to guarantee 100% visibility first. Then we can style.

// Actually, let's just use the standard icon for both but maybe add a classname or just accept standard blue for now to fix the "not showing" bug.
// Reliability > Style for this fix step.

const restaurantIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/markers-default/orange-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/markers-default/blue-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});


interface MapViewProps {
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
}

export default function MapView({ restaurant, user }: MapViewProps) {
    const centerLat = (restaurant.lat + user.lat) / 2
    const centerLng = (restaurant.lng + user.lng) / 2

    // Auto-fit estimations
    const latDiff = Math.abs(restaurant.lat - user.lat)
    const zoom = latDiff > 0.1 ? 11 : latDiff > 0.05 ? 12 : 13

    return (
        <div className="h-full w-full rounded-xl overflow-hidden shadow-inner border border-gray-200">
            <MapContainer
                center={[centerLat, centerLng]}
                zoom={zoom}
                scrollWheelZoom={false}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Marker position={[restaurant.lat, restaurant.lng]} icon={restaurantIcon}>
                    <Popup>
                        <div className="font-bold text-orange-600">{restaurant.name}</div>
                        Restaurant Location
                    </Popup>
                </Marker>

                <Marker position={[user.lat, user.lng]} icon={userIcon}>
                    <Popup>
                        <div className="font-bold text-blue-600">Your Location</div>
                        {user.address}
                    </Popup>
                </Marker>

                <Polyline
                    positions={[
                        [restaurant.lat, restaurant.lng],
                        [user.lat, user.lng]
                    ]}
                    pathOptions={{ color: 'orange', dashArray: '10, 10', weight: 3 }}
                />
            </MapContainer>
        </div>
    )
}
