"use client"

import { useEffect, useState } from "react"
import { MapPin, ChevronDown, Crosshair, Loader2, Navigation } from "lucide-react"
import { cn } from "@/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface LocationHeaderProps {
    className?: string
}

interface RecentLocation {
    label: string
}

const STORAGE_KEY = "yumcart.customer.location"
const DEFAULT_LOCATION = "Select location"
const INITIAL_RECENT: RecentLocation[] = [{ label: "Home" }, { label: "Office" }]

function formatCoords(lat: number, lng: number) {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
}

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
        const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
            { cache: "no-store" }
        )

        if (!response.ok) return null
        const data = await response.json()

        const locality = data?.locality || data?.city || data?.principalSubdivision || data?.countryName
        const region = data?.principalSubdivisionCode || data?.principalSubdivision
        if (!locality && !region) return null
        return [locality, region].filter(Boolean).join(", ")
    } catch (error) {
        console.warn("Reverse geocoding failed:", error)
        return null
    }
}

export default function LocationHeader({ className }: LocationHeaderProps) {
    const [location, setLocation] = useState(DEFAULT_LOCATION)
    const [recentLocations, setRecentLocations] = useState<RecentLocation[]>(INITIAL_RECENT)
    const [isLoading, setIsLoading] = useState(false)
    const [locationError, setLocationError] = useState<string | null>(null)

    useEffect(() => {
        if (typeof window === "undefined") return

        const frame = window.requestAnimationFrame(() => {
            const stored = window.localStorage.getItem(STORAGE_KEY)
            if (!stored) return

            setLocation(stored)
            setRecentLocations((prev) => [{ label: stored }, ...prev.filter((item) => item.label !== stored)].slice(0, 3))
        })

        return () => window.cancelAnimationFrame(frame)
    }, [])

    const handlePreciseLocation = async () => {
        setIsLoading(true)
        setLocationError(null)

        if (!("geolocation" in navigator)) {
            setIsLoading(false)
            setLocationError("Geolocation is not supported on this device.")
            return
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords
                const reverseLabel = await reverseGeocode(latitude, longitude)
                const nextLocation = reverseLabel || formatCoords(latitude, longitude)

                setLocation(nextLocation)
                setRecentLocations((prev) => {
                    const withoutDup = prev.filter((item) => item.label !== nextLocation)
                    return [{ label: nextLocation }, ...withoutDup].slice(0, 3)
                })
                window.localStorage.setItem(STORAGE_KEY, nextLocation)
                setIsLoading(false)
            },
            (error) => {
                console.error("Error getting location", error)
                setIsLoading(false)
                if (error.code === error.PERMISSION_DENIED) {
                    setLocationError("Location permission denied. Please enable location access.")
                } else {
                    setLocationError("Could not fetch precise location right now.")
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
            }
        )
    }

    return (
        <div className={cn("flex flex-col items-center justify-center gap-1", className)}>
            <div className="flex items-center gap-1 text-orange-100 text-xs uppercase tracking-wider font-medium">
                <MapPin className="h-3 w-3" />
                <span>Delivering to</span>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 text-white font-bold text-lg leading-none hover:opacity-90 transition-opacity outline-none">
                        <span>{location}</span>
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <ChevronDown className="h-4 w-4" />
                        )}
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    className="w-72 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                    align="center"
                    sideOffset={10}
                >
                    <DropdownMenuLabel>Current Location</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={handlePreciseLocation}
                        className="cursor-pointer text-orange-600 dark:text-orange-500 font-medium gap-2 focus:text-orange-700 focus:bg-orange-50 dark:focus:bg-orange-900/10"
                    >
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Crosshair className="h-4 w-4" />
                        )}
                        Use Precise Location
                    </DropdownMenuItem>
                    {locationError && (
                        <>
                            <DropdownMenuSeparator />
                            <div className="px-2 pb-1 text-xs text-red-500">{locationError}</div>
                        </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel className="text-xs text-gray-500 font-normal">Recent Locations</DropdownMenuLabel>
                    {recentLocations.map((item) => (
                        <DropdownMenuItem
                            key={item.label}
                            onClick={() => setLocation(item.label)}
                            className="cursor-pointer gap-2"
                        >
                            <Navigation className="h-4 w-4 text-gray-400" />
                            {item.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
