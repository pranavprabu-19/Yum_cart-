"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
    Clock, CheckCircle, ChefHat, Package, Truck, XCircle,
    Phone, Search, ArrowLeft, Loader2, UserPlus, Star, RefreshCw
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { formatPrice } from "@yum-cart/lib"
import { DriverAssignmentModal } from "./driver-assignment-modal"
import { FeedbackBanner } from "@yum-cart/ui"

interface OrderItem {
    id: string
    name: string
    quantity: number
    price: number
    image: string | null
    isVeg: boolean
}

interface Order {
    id: string
    status: string
    total: number
    subtotal: number
    deliveryFee: number
    discount: number
    createdAt: Date | string
    deliveryAddress: string | null
    orderNotes: string | null
    paymentMethod: string
    paymentStatus: string
    customer: {
        name: string | null
        phone: string | null
        email: string | null
    }
    items: OrderItem[]
    deliveryPartner: {
        name: string
        phone: string
        rating?: number
    } | null
}

interface OrderManagementProps {
    orders: Order[]
    counts: Record<string, number>
    restaurantName: string
}

const statusConfig: Record<string, { label: string; color: string; icon: LucideIcon; nextStatus?: string; nextLabel?: string }> = {
    "PENDING": { label: "New Order", color: "amber", icon: Clock, nextStatus: "CONFIRMED", nextLabel: "Accept Order" },
    "CONFIRMED": { label: "Confirmed", color: "blue", icon: CheckCircle, nextStatus: "PREPARING", nextLabel: "Start Preparing" },
    "ACCEPTED": { label: "Accepted", color: "blue", icon: CheckCircle, nextStatus: "PREPARING", nextLabel: "Start Preparing" },
    "PREPARING": { label: "Preparing", color: "purple", icon: ChefHat, nextStatus: "READY", nextLabel: "Mark Ready" },
    "READY": { label: "Ready", color: "indigo", icon: Package, nextStatus: "PICKED_UP", nextLabel: "Picked Up" },
    "PICKED_UP": { label: "Out for Delivery", color: "cyan", icon: Truck },
    "DELIVERED": { label: "Delivered", color: "emerald", icon: CheckCircle },
    "CANCELLED": { label: "Cancelled", color: "red", icon: XCircle }
}

const statusTabs = [
    { key: "ALL", label: "All Orders" },
    { key: "PENDING", label: "New" },
    { key: "CONFIRMED", label: "Confirmed" },
    { key: "PREPARING", label: "Preparing" },
    { key: "READY", label: "Ready" },
    { key: "DELIVERED", label: "Delivered" }
]

export function OrderManagement({ orders, counts, restaurantName }: OrderManagementProps) {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState("ALL")
    const [updating, setUpdating] = useState<string | null>(null)
    const [refreshing, setRefreshing] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [showDriverModal, setShowDriverModal] = useState(false)
    const [orderForAssignment, setOrderForAssignment] = useState<string | null>(null)
    const [feedback, setFeedback] = useState<{ variant: "success" | "error"; message: string } | null>(null)

    const filteredOrders = orders.filter(order => {
        const matchesTab =
            activeTab === "ALL" ||
            order.status === activeTab ||
            (activeTab === "CONFIRMED" && order.status === "ACCEPTED")
        const matchesSearch = searchQuery === "" || 
            order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer.phone?.includes(searchQuery)
        return matchesTab && matchesSearch
    })

    const updateOrderStatus = async (orderId: string, newStatus: string) => {
        setUpdating(orderId)
        try {
            const response = await fetch("/api/restaurant-admin/orders/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, status: newStatus })
            })

            if (!response.ok) {
                const contentType = response.headers.get("content-type")
                let errorMessage = "Failed to update order"
                
                if (contentType && contentType.includes("application/json")) {
                    try {
                        const errorData = await response.json()
                        errorMessage = errorData.error || errorMessage
                    } catch {
                        errorMessage = `HTTP ${response.status}: ${response.statusText}`
                    }
                }
                
                console.error("Failed to update order:", errorMessage)
                setFeedback({ variant: "error", message: errorMessage })
                setUpdating(null)
                return
            }

            setFeedback({ variant: "success", message: "Order status updated successfully." })
            router.refresh()
        } catch (error: unknown) {
            console.error("Failed to update order:", error)
            setFeedback({
                variant: "error",
                message: error instanceof Error ? error.message : "Failed to update order. Please try again.",
            })
        } finally {
            setUpdating(null)
        }
    }

    const refreshOrders = () => {
        setRefreshing(true)
        setFeedback(null)
        router.refresh()
        window.setTimeout(() => setRefreshing(false), 700)
    }

    const handleAssignDriverClick = (orderId: string) => {
        setOrderForAssignment(orderId)
        setShowDriverModal(true)
    }

    const handleDriverAssigned = () => {
        setFeedback({ variant: "success", message: "Driver assigned successfully." })
        router.refresh()
    }

    const canAssignDriver = (order: Order) => {
        return (order.status === "PREPARING" || order.status === "READY") && !order.deliveryPartner
    }

    const totalPending = (counts["PENDING"] || 0) + (counts["CONFIRMED"] || 0) + (counts["ACCEPTED"] || 0) + (counts["PREPARING"] || 0)

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Header */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/restaurant-admin"
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Order Management</h1>
                                <p className="text-sm text-gray-500">{restaurantName}</p>
                            </div>
                        </div>
                        {totalPending > 0 && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                                <Clock className="w-5 h-5 text-amber-600" />
                                <span className="font-bold text-amber-600">{totalPending} orders need action</span>
                            </div>
                        )}
                    </div>

                    {/* Search & Filters */}
                    <div className="mt-4 flex items-center gap-4">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by order ID, customer name or phone..."
                                className="w-full h-10 pl-10 pr-4 bg-gray-100 dark:bg-gray-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            />
                        </div>
                        <button
                            onClick={refreshOrders}
                            disabled={refreshing}
                            className="h-10 px-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
                            Refresh
                        </button>
                    </div>

                    {feedback && (
                        <div className="mt-4">
                            <FeedbackBanner
                                variant={feedback.variant}
                                message={feedback.message}
                                className={feedback.variant === "error"
                                    ? "border-red-500/20 bg-red-500/10 text-red-200"
                                    : "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                                }
                            />
                        </div>
                    )}

                    {/* Status Tabs */}
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                        {statusTabs.map((tab) => {
                            const count = tab.key === "ALL" 
                                ? orders.length 
                                : tab.key === "CONFIRMED"
                                    ? (counts["CONFIRMED"] || 0) + (counts["ACCEPTED"] || 0)
                                    : counts[tab.key] || 0
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                                        activeTab === tab.key
                                            ? "bg-emerald-500 text-white"
                                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                    }`}
                                >
                                    {tab.label}
                                    {count > 0 && (
                                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                                            activeTab === tab.key
                                                ? "bg-white/20"
                                                : "bg-gray-200 dark:bg-gray-700"
                                        }`}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Orders List */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="space-y-4">
                    {filteredOrders.map((order) => {
                        const config = statusConfig[order.status] || statusConfig["PENDING"]
                        const StatusIcon = config.icon
                        
                        return (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
                            >
                                {/* Order Header */}
                                <div className="p-4 flex items-start justify-between border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-start gap-4">
                                        <div className={`w-12 h-12 bg-${config.color}-100 dark:bg-${config.color}-900/30 rounded-xl flex items-center justify-center`}>
                                            <StatusIcon className={`w-6 h-6 text-${config.color}-600`} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono font-bold text-gray-900 dark:text-white">
                                                    #{order.id.slice(-6).toUpperCase()}
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-${config.color}-100 dark:bg-${config.color}-900/30 text-${config.color}-600`}>
                                                    {config.label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {new Date(order.createdAt).toLocaleString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    hour: "numeric",
                                                    minute: "2-digit"
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-gray-900 dark:text-white">
                                            {formatPrice(order.total)}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {order.paymentStatus} • {order.paymentMethod}
                                        </p>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                                    <div className="space-y-2">
                                        {order.items.map((item) => (
                                            <div key={item.id} className="flex items-center gap-3">
                                                <span className={`w-4 h-4 rounded border-2 ${item.isVeg ? "border-green-500" : "border-red-500"}`}>
                                                    <span className={`block w-2 h-2 m-0.5 rounded-sm ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                                </span>
                                                <span className="font-medium text-gray-900 dark:text-white">{item.quantity}x</span>
                                                <span className="text-gray-600 dark:text-gray-300">{item.name}</span>
                                                <span className="ml-auto text-sm text-gray-500">{formatPrice(item.price * item.quantity)}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {order.orderNotes && (
                                        <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                                            <p className="text-sm text-amber-800 dark:text-amber-200">
                                                <strong>Note:</strong> {order.orderNotes}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Driver Info / Assignment Status */}
                                {(order.deliveryPartner || canAssignDriver(order)) && (
                                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                                        {order.deliveryPartner ? (
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center border-2 border-orange-500/20">
                                                        <Truck className="w-5 h-5 text-orange-500" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-bold text-gray-900 dark:text-white">
                                                                {order.deliveryPartner.name}
                                                            </p>
                                                            {order.deliveryPartner.rating && (
                                                                <div className="flex items-center gap-1">
                                                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                        {order.deliveryPartner.rating.toFixed(1)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                                            <a
                                                                href={`tel:${order.deliveryPartner.phone}`}
                                                                className="flex items-center gap-1 hover:text-orange-500 transition-colors"
                                                            >
                                                                <Phone className="w-3 h-3" />
                                                                {order.deliveryPartner.phone}
                                                            </a>
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                                                    Driver Assigned
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                        <Truck className="w-5 h-5 text-gray-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            Waiting for driver
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            Order is available for drivers to accept in their portal
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleAssignDriverClick(order.id)}
                                                    className="px-4 py-2 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
                                                >
                                                    <UserPlus className="w-4 h-4" />
                                                    Assign Driver
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Customer Info */}
                                <div className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{order.customer.name || "Customer"}</p>
                                            <div className="flex items-center gap-3 text-sm text-gray-500">
                                                {order.customer.phone && (
                                                    <a href={`tel:${order.customer.phone}`} className="flex items-center gap-1 hover:text-emerald-500">
                                                        <Phone className="w-4 h-4" />
                                                        {order.customer.phone}
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-2">
                                        {order.status === "PENDING" && (
                                            <button
                                                onClick={() => updateOrderStatus(order.id, "CANCELLED")}
                                                disabled={updating === order.id}
                                                className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 font-medium rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                                            >
                                                Reject
                                            </button>
                                        )}
                                        {config.nextStatus && (
                                            <button
                                                onClick={() => updateOrderStatus(order.id, config.nextStatus!)}
                                                disabled={updating === order.id}
                                                className="px-6 py-2 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-2"
                                            >
                                                {updating === order.id ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    config.nextLabel
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )
                    })}

                    {filteredOrders.length === 0 && (
                        <div className="text-center py-12">
                            <Package className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                            <p className="text-gray-500">No orders found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Driver Assignment Modal */}
            <DriverAssignmentModal
                isOpen={showDriverModal}
                onClose={() => {
                    setShowDriverModal(false)
                    setOrderForAssignment(null)
                }}
                orderId={orderForAssignment || ""}
                onDriverAssigned={handleDriverAssigned}
            />
        </div>
    )
}
