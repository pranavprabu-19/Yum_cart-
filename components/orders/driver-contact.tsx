"use client"

import { Phone, MessageSquare, Star, User } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DriverContactProps {
  driver?: {
    id: string
    name: string
    phone: string
    rating: number
    ratingCount: number
  } | null
}

export default function DriverContact({ driver }: DriverContactProps) {
  if (!driver) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <User className="h-5 w-5" />
          Delivery Partner
        </h3>
        <p className="text-gray-500 text-sm">No driver assigned yet</p>
      </div>
    )
  }

  const handleCall = () => {
    window.location.href = `tel:${driver.phone}`
  }

  const handleMessage = () => {
    // Open WhatsApp with a pre-filled message
    const cleanPhone = driver.phone.replace(/\D/g, '') // Remove non-digits
    // Default to India (91) if no country code exists/assumed
    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone

    // Construct WhatsApp URL
    const message = encodeURIComponent(`Hi ${driver.name}, I have a question about my order.`)
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${message}`

    window.open(whatsappUrl, '_blank')
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <User className="h-5 w-5" />
        Delivery Partner
      </h3>

      <div className="space-y-4">
        <div>
          <p className="font-bold text-gray-900 mb-1">{driver.name}</p>
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-gray-600">
              {driver.rating.toFixed(1)} ({driver.ratingCount} reviews)
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleCall}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            <Phone className="h-4 w-4" />
            Call Driver
          </Button>
          <Button
            onClick={handleMessage}
            variant="outline"
            className="flex-1"
          >
            <MessageSquare className="h-4 w-4" />
            Message
          </Button>
        </div>
      </div>
    </div>
  )
}
