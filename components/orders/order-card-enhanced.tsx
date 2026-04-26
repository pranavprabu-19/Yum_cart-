"use client"

import { useState } from "react"
import Link from "next/link"
import { formatPrice } from "@/lib/utils"
import { Package, ChevronRight, Clock, MapPin, Receipt, RotateCcw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import CancelOrderModal from "./cancel-order-modal"

interface OrderCardEnhancedProps {
  order: {
    id: string
    status: string
    total: number
    createdAt: Date
    restaurant: {
      name: string
    }
    items: Array<{
      id: string
      quantity: number
      menuItem: {
        name: string
      }
    }>
  }
  onReorder?: (orderId: string) => void
  onCancel?: (orderId: string) => void
}

export default function OrderCardEnhanced({
  order,
  onReorder,
  onCancel
}: OrderCardEnhancedProps) {
  const [showCancelModal, setShowCancelModal] = useState(false)
  const canCancel = order.status === "PENDING" || order.status === "PREPARING"
  const canReorder = order.status === "DELIVERED" || order.status === "CANCELLED"

  const statusColors = {
    PENDING: "bg-yellow-100 text-yellow-700",
    PREPARING: "bg-blue-100 text-blue-700",
    OUT_FOR_DELIVERY: "bg-purple-100 text-purple-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700"
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl hover:shadow-md transition-all group overflow-hidden">
      <Link href={`/order/${order.id}`}>
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 text-lg group-hover:text-orange-600 transition-colors mb-1">
                {order.restaurant.name}
              </h3>
              <p className="text-sm text-gray-500 mb-2">
                {new Date(order.createdAt).toLocaleString()}
              </p>
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <span className="flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  {order.items.length} items
                </span>
                <span>Order #{order.id.slice(-6)}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                statusColors[order.status as keyof typeof statusColors] || "bg-gray-100 text-gray-700"
              }`}>
                {order.status.replace(/_/g, " ")}
              </span>
              <span className="font-bold text-gray-900">{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-50">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
              {order.items.slice(0, 3).map((item, idx) => (
                <span key={item.id}>
                  {item.quantity}x {item.menuItem.name}
                  {idx < Math.min(order.items.length, 3) - 1 && ", "}
                </span>
              ))}
              {order.items.length > 3 && (
                <span className="text-gray-400">+{order.items.length - 3} more</span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Quick Actions */}
      <div className="px-6 pb-4 flex gap-2 border-t border-gray-50 pt-4">
        <Link href={`/order/${order.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            <Receipt className="h-4 w-4" />
            View Details
          </Button>
        </Link>
        {canReorder && onReorder && (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault()
              onReorder(order.id)
            }}
            className="flex-1"
          >
            <RotateCcw className="h-4 w-4" />
            Reorder
          </Button>
        )}
        {canCancel && (
          <Button
            variant="destructive"
            size="sm"
            onClick={(e) => {
              e.preventDefault()
              setShowCancelModal(true)
            }}
            className="flex-1"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
        )}
      </div>

      {showCancelModal && (
        <CancelOrderModal
          orderId={order.id}
          onClose={() => setShowCancelModal(false)}
          onSuccess={() => {
            setShowCancelModal(false)
            onCancel?.(order.id)
          }}
        />
      )}
    </div>
  )
}
