"use client"

import { useEffect, useState } from "react"
import { Clock } from "lucide-react"

interface OpenStatusBadgeProps {
    openTime: string
    closeTime: string
}

export default function OpenStatusBadge({ openTime, closeTime }: OpenStatusBadgeProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [hasMounted, setHasMounted] = useState(false)

    useEffect(() => {
        // eslint-disable-next-line
        setHasMounted(true)
    }, [])

    useEffect(() => {
        const checkOpenStatus = () => {
            const now = new Date()
            const currentTime = now.getHours() * 60 + now.getMinutes()

            const [openHour, openMinute] = openTime.split(':').map(Number)
            const [closeHour, closeMinute] = closeTime.split(':').map(Number)

            const openMinutes = openHour * 60 + openMinute
            const closeMinutes = closeHour * 60 + closeMinute

            if (closeMinutes < openMinutes) {
                // Overnight open (e.g. 10 PM to 2 AM)
                setIsOpen(currentTime >= openMinutes || currentTime <= closeMinutes)
            } else {
                setIsOpen(currentTime >= openMinutes && currentTime <= closeMinutes)
            }
        }

        checkOpenStatus()
        const interval = setInterval(checkOpenStatus, 60000) // Check every minute
        return () => clearInterval(interval)
    }, [openTime, closeTime])

    if (!hasMounted) return null

    return (
        <div className={`flex items-center gap-1 px-2 py-1 rounded text-sm font-bold ${isOpen ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}>
            <Clock className="h-4 w-4" />
            <span>{isOpen ? "Open Now" : "Closed"}</span>
            <span className="text-xs font-normal opacity-75 ml-1">({openTime} - {closeTime})</span>
        </div>
    )
}
