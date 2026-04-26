"use client"

import dynamic from "next/dynamic"

const Map = dynamic(() => import("./map"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-gray-100 rounded-xl animate-pulse flex items-center justify-center">Loading Map...</div>
})

export default function MapWrapper({ latitude, longitude }: { latitude?: number, longitude?: number }) {
    return <Map latitude={latitude} longitude={longitude} />
}
