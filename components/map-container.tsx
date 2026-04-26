"use client"

import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const MapView = dynamic(() => import("./google-map-view"), {
    loading: () => (
        <div className="h-64 w-full bg-gray-100 flex items-center justify-center rounded-xl text-gray-400">
            <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="text-sm">Loading Google Maps...</span>
            </div>
        </div>
    ),
    ssr: false
})

export default MapView
