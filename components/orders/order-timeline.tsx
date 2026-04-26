"use client"

import { CheckCircle2, Clock, Package, Truck, Home } from "lucide-react"

interface TimelineEvent {
  status: string
  timestamp: Date
  label: string
  description?: string
}

interface OrderTimelineProps {
  order: {
    status: string
    createdAt: Date
    pickupTime?: Date | null
    deliveredAt?: Date | null
    updatedAt: Date
  }
}

export default function OrderTimeline({ order }: OrderTimelineProps) {
  const events: TimelineEvent[] = [
    {
      status: "PENDING",
      timestamp: order.createdAt,
      label: "Order Placed",
      description: "Your order has been placed successfully"
    }
  ]

  if (order.status !== "PENDING") {
    events.push({
      status: "PREPARING",
      timestamp: order.updatedAt,
      label: "Preparing",
      description: "Restaurant is preparing your order"
    })
  }

  if (order.status === "OUT_FOR_DELIVERY" || order.status === "DELIVERED") {
    if (order.pickupTime) {
      events.push({
        status: "OUT_FOR_DELIVERY",
        timestamp: order.pickupTime,
        label: "Out for Delivery",
        description: "Your order is on the way"
      })
    }
  }

  if (order.status === "DELIVERED" && order.deliveredAt) {
    events.push({
      status: "DELIVERED",
      timestamp: order.deliveredAt,
      label: "Delivered",
      description: "Your order has been delivered"
    })
  }

  const getStatusIcon = (status: string, isActive: boolean, isCompleted: boolean) => {
    if (isCompleted) {
      return <CheckCircle2 className="h-5 w-5 text-green-500" />
    }
    if (isActive) {
      return <Clock className="h-5 w-5 text-orange-500 animate-pulse" />
    }
    return <Clock className="h-5 w-5 text-gray-400" />
  }

  const currentStatusIndex = events.findIndex(e => e.status === order.status)
  if (currentStatusIndex === -1) {
    events.push({
      status: order.status,
      timestamp: order.updatedAt,
      label: order.status.replace(/_/g, " "),
      description: `Order is ${order.status.toLowerCase()}`
    })
  }

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-gray-900 text-lg">Order Timeline</h3>
      <div className="relative">
        {events.map((event, index) => {
          const isCompleted = index < currentStatusIndex || (index === currentStatusIndex && order.status === "DELIVERED")
          const isActive = index === currentStatusIndex && order.status !== "DELIVERED"
          const isLast = index === events.length - 1

          return (
            <div key={index} className="relative flex gap-4 pb-6">
              {/* Timeline Line */}
              {!isLast && (
                <div className={`absolute left-[18px] top-8 w-0.5 h-full ${
                  isCompleted ? "bg-green-500" : "bg-gray-200"
                }`} />
              )}

              {/* Icon */}
              <div className="relative z-10 flex-shrink-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted ? "bg-green-100" : isActive ? "bg-orange-100" : "bg-gray-100"
                }`}>
                  {getStatusIcon(event.status, isActive, isCompleted)}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`font-bold ${
                    isActive ? "text-orange-600" : isCompleted ? "text-green-600" : "text-gray-600"
                  }`}>
                    {event.label}
                  </h4>
                  <span className="text-xs text-gray-500">
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
                {event.description && (
                  <p className="text-sm text-gray-600">{event.description}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
