"use client"

import { useState, useEffect } from "react"
import { MapPin, Loader2, Locate, MapPinned } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { getAvailableLocations } from "@/actions/get-locations"

type LocationData = {
    state: string
    cities: string[]
}

export default function LocationHeader() {
    const [city, setCity] = useState("India")
    const [loading, setLoading] = useState(false)
    const [open, setOpen] = useState(false)
    const [isMounted, setIsMounted] = useState(false)

    // Data for manual selection
    const [locations, setLocations] = useState<LocationData[]>([])
    const [selectedState, setSelectedState] = useState("")
    const [selectedCity, setSelectedCity] = useState("")

    useEffect(() => {
        setIsMounted(true)
        // Hydrate from cookie if available
        const getCookie = (name: string) => {
            const value = `; ${document.cookie}`
            const parts = value.split(`; ${name}=`)
            if (parts.length === 2) return parts.pop()?.split(';').shift()
        }

        // Priority: Filter > GPS City > Default
        const savedCityFilter = getCookie("user_city_filter")
        const gpsCity = getCookie("user_city")
        const hasLocation = getCookie("user_location")

        if (savedCityFilter) {
            setCity(decodeURIComponent(savedCityFilter))
        } else if (gpsCity) {
            setCity(decodeURIComponent(gpsCity))
        }

        // Auto-detect location if not set or just starting
        if (!hasLocation && !savedCityFilter) {
            // Check permission first to avoid prompt spam if denied previously
            if (navigator.permissions && navigator.permissions.query) {
                navigator.permissions.query({ name: 'geolocation' }).then(function (result) {
                    if (result.state === 'granted' || result.state === 'prompt') {
                        handleDetectLocation()
                    }
                })
            } else {
                handleDetectLocation()
            }
        }

        // Fetch available locations
        getAvailableLocations().then(setLocations)
    }, [])

    const handleSaveManualLocation = () => {
        if (!selectedCity) return

        // Set cookie and reload
        document.cookie = `user_city_filter=${encodeURIComponent(selectedCity)}; path=/; max-age=86400`
        // Clear GPS location to prioritize manual selection visual
        // document.cookie = `user_location=; path=/; max-age=0` 

        setCity(selectedCity)
        setOpen(false)
        window.location.reload()
    }

    const handleDetectLocation = () => {
        setLoading(true)
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser. Please select a location manually.")
            setLoading(false)
            return
        }

        // Check if we're in a secure context (HTTPS or localhost)
        if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && !window.location.hostname.startsWith('192.168.')) {
            alert("Geolocation requires a secure connection (HTTPS) or local network. Please select a location manually.")
            setLoading(false)
            return
        }

        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords

            try {
                // Clear manual filter to use GPS
                document.cookie = `user_city_filter=; path=/; max-age=0`
                document.cookie = `user_location=${latitude},${longitude}; path=/; max-age=86400`

                // Fetch city name from Google (Optional but good for UI)
                // Only if API key is available
                if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
                    try {
                        const response = await fetch(
                            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
                        )
                        const data = await response.json()
                        let detectedCity = "Detected Location"
                        if (data.status === "OK" && data.results?.[0]) {
                            const addressComponents = data.results[0].address_components
                            const locality = addressComponents.find((c: any) => c.types.includes("locality"))?.long_name
                            detectedCity = locality || "Detected Location"
                        }

                        document.cookie = `user_city=${encodeURIComponent(detectedCity)}; path=/; max-age=86400`
                        setCity(detectedCity)
                    } catch (geocodeError) {
                        // If geocoding fails, still use coordinates
                        console.warn("Geocoding failed, using coordinates:", geocodeError)
                        setCity("Detected Location")
                    }
                } else {
                    // No API key, just use coordinates
                    setCity("Detected Location")
                }

                window.location.reload()

            } catch (error) {
                // Use console.warn instead of console.error
                console.warn("Location processing failed", error)
                // Even if processing fails, we have coordinates
                window.location.reload()
            } finally {
                setLoading(false)
            }
        }, (error) => {
            // Handle geolocation errors gracefully without showing console errors
            // Error code 0 = PERMISSION_DENIED, 1 = POSITION_UNAVAILABLE, 2 = TIMEOUT
            let errorMessage = "Location access denied. Please enable location permissions in your browser settings."

            if (error.code === error.TIMEOUT) {
                errorMessage = "Location request timed out. Please try again."
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                errorMessage = "Location information is unavailable. Please try selecting a location manually."
            } else if (error.code === error.PERMISSION_DENIED) {
                errorMessage = "Location access denied. Please enable location permissions or select a location manually."
            }

            // Use console.warn instead of console.error to avoid Next.js error overlay
            console.warn("Geolocation error:", {
                code: error.code,
                message: error.message,
                userMessage: errorMessage
            })

            // Show user-friendly message
            alert(errorMessage)
            setLoading(false)
        }, {
            // Add timeout and options to prevent hanging
            timeout: 10000,
            maximumAge: 0,
            enableHighAccuracy: false
        })
    }

    // Get cities for selected state
    const currentCities = locations.find(l => l.state === selectedState)?.cities || []

    if (!isMounted) {
        return (
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <div className="bg-white/90 backdrop-blur-md py-2 px-4 rounded-full shadow-sm border border-gray-200 flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer hover:bg-white transition-colors">
                    <MapPin className="h-4 w-4 text-orange-600" />
                    <span>{city}</span>
                    <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">Change</span>
                </div>
            </div>
        )
    }

    return (
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <div className="bg-white/90 backdrop-blur-md py-2 px-4 rounded-full shadow-sm border border-gray-200 flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer hover:bg-white transition-colors">
                        <MapPin className="h-4 w-4 text-orange-600" />
                        <span>{city}</span>
                        <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">Change</span>
                    </div>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Select Location</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">State</label>
                            <Select onValueChange={setSelectedState} value={selectedState}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select State" />
                                </SelectTrigger>
                                <SelectContent>
                                    {locations.map(loc => (
                                        <SelectItem key={loc.state} value={loc.state}>{loc.state}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">City / District</label>
                            <Select onValueChange={setSelectedCity} value={selectedCity} disabled={!selectedState}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select City" />
                                </SelectTrigger>
                                <SelectContent>
                                    {currentCities.map(c => (
                                        <SelectItem key={c} value={c}>{c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button onClick={handleSaveManualLocation} className="w-full bg-orange-600 hover:bg-orange-700" disabled={!selectedCity}>
                            Confirm Location
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-gray-500">Or</span>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            onClick={handleDetectLocation}
                            disabled={loading}
                            className="w-full flex items-center gap-2"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Locate className="h-4 w-4" />}
                            Use Current Location
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
