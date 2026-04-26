"use client"

import { useState, useEffect } from "react"
import { getUserOrders } from "@/actions/orders"
import OrderHistoryFilters, { type OrderFilters } from "@/components/orders/order-history-filters"
import OrderCardEnhanced from "@/components/orders/order-card-enhanced"
import { EmptyState } from "@/components/ui/empty-state"
import { Package } from "lucide-react"
import { reorderItems } from "@/actions/reorder"

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<OrderFilters>({
    status: null,
    dateRange: "all",
    restaurantName: "",
    searchQuery: "",
    sortBy: "date-desc"
  })
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [total, setTotal] = useState(0)

  const loadOrders = async () => {
    setLoading(true)
    try {
      const result = await getUserOrders(filters, page, 10)
      if (result) {
        if (page === 0) {
          setOrders(result.orders)
        } else {
          setOrders(prev => [...prev, ...result.orders])
        }
        setHasMore(result.hasMore)
        setTotal(result.total)
      }
    } catch (error) {
      console.error("Error loading orders:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(0)
    loadOrders()
  }, [filters])

  useEffect(() => {
    if (page > 0) {
      loadOrders()
    }
  }, [page])

  const handleReorder = async (orderId: string) => {
    const result = await reorderItems(orderId)
    if (result.success) {
      window.location.href = "/cart"
    } else {
      alert(result.error || "Failed to reorder")
    }
  }

  const handleCancel = async (orderId: string) => {
    if (!confirm("Are you sure you want to cancel this order?")) return
    // Cancel order logic will be implemented in cancel-order actions
    alert("Cancellation feature coming soon")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Order History</h2>
        <p className="text-gray-500 dark:text-gray-400">
          {total > 0 && `${total} ${total === 1 ? "order" : "orders"} found`}
        </p>
      </div>

      <OrderHistoryFilters
        filters={filters}
        onFiltersChange={(newFilters) => {
          setFilters(newFilters)
          setPage(0)
        }}
      />

      {loading && page === 0 ? (
        <div className="text-center py-8 text-gray-500">Loading orders...</div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8 text-gray-400" />}
          title="No orders found"
          description="Looks like you haven't placed any orders yet, or no orders match your filters."
          action={{
            label: "Start Ordering",
            href: "/"
          }}
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map(order => (
              <OrderCardEnhanced
                key={order.id}
                order={order}
                onReorder={handleReorder}
                onCancel={handleCancel}
              />
            ))}
          </div>

          {hasMore && (
            <button
              onClick={() => setPage(prev => prev + 1)}
              className="w-full py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Load More Orders
            </button>
          )}
        </>
      )}
    </div>
  )
}
