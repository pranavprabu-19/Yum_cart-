"use client"

import { useState, useEffect } from "react"
import { MenuItem } from "@prisma/client"
import MenuItemCard from "./menu-item-card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Clock } from "lucide-react"

interface MenuSectionProps {
    menu: MenuItem[]
    restaurantId: string
    currency: string
    region: string
    openTime?: string
    closeTime?: string
}

export default function MenuSection({ menu, restaurantId, currency, region, openTime = "09:00", closeTime = "22:00" }: MenuSectionProps) {
    const [isVegOnly, setIsVegOnly] = useState(false)
    const [isClosed, setIsClosed] = useState(false)

    useEffect(() => {
        const checkOpenStatus = () => {
            const now = new Date()
            const currentTime = now.getHours() * 60 + now.getMinutes()

            const [openHour, openMinute] = openTime.split(':').map(Number)
            const [closeHour, closeMinute] = closeTime.split(':').map(Number)

            const start = openHour * 60 + openMinute
            const end = closeHour * 60 + closeMinute

            // Handle overnight hours if needed, though most places close same day
            if (currentTime < start || currentTime > end) {
                setIsClosed(true)
            }
        }
        checkOpenStatus()
    }, [openTime, closeTime])

    const filteredMenu = isVegOnly
        ? menu.filter(item => item.isVeg)
        : menu

    return (
        <div>
            {/* Closed Notification Dialog */}
            <Dialog open={isClosed} onOpenChange={setIsClosed}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Clock className="h-5 w-5" /> Restaurant Currently Closed
                        </DialogTitle>
                        <DialogDescription className="pt-2">
                            This restaurant is closed for orders at the moment.
                            <br />
                            <strong>Open Hours:</strong> {openTime} - {closeTime}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="bg-orange-50 p-4 rounded-lg text-sm text-orange-800">
                        You can still browse the menu, but orders cannot be placed right now.
                    </div>
                </DialogContent>
            </Dialog>

            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Menu</h2>
                <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-sm border">
                    <Switch
                        id="veg-mode"
                        checked={isVegOnly}
                        onCheckedChange={setIsVegOnly}
                        className="data-[state=checked]:bg-green-600"
                    />
                    <Label htmlFor="veg-mode" className="text-sm font-medium cursor-pointer text-gray-700">
                        Veg Only 🌿
                    </Label>
                </div>
            </div>

            {filteredMenu.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                    <p className="text-gray-500">No items found matching your filter.</p>
                </div>
            ) : (
                <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${isClosed ? 'opacity-75 grayscale-[0.5] pointer-events-none' : ''}`}>
                    {filteredMenu.map(item => (
                        <MenuItemCard
                            key={item.id}
                            item={item}
                            restaurantId={restaurantId}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
