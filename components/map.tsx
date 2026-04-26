"use client"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import { useEffect, useState } from "react"

// Fix for default markers in Next.js
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
})

export default function OrderMap({ latitude = 40.7128, longitude = -74.0060 }: { latitude?: number, longitude?: number }) {
    const [position, setPosition] = useState<[number, number]>([latitude, longitude])

    useEffect(() => {
        // eslint-disable-next-line
        setPosition([latitude, longitude])
    }, [latitude, longitude])

    return (
        <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-sm border border-gray-100 z-10">
            <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }} key={`${latitude}-${longitude}`}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position} icon={icon}>
                    <Popup>
                        Driver Location (Simulated)
                    </Popup>
                </Marker>
            </MapContainer>
        </div>
    )
}
