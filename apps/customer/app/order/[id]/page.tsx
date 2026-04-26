import prisma from "@yum-cart/database"
import MapContainer from "@/components/map-container"
import { CheckCircle2, Package, Truck, Clock } from "lucide-react"
import { notFound } from "next/navigation"
import { formatPrice } from "@yum-cart/lib"

import OrderTimeline from "@/components/orders/order-timeline"
import DriverContact from "@/components/orders/driver-contact"
import OrderFeedback from "@/components/orders/order-feedback"
import { LiveOrderTracking } from "@/components/orders/live-order-tracking"

export const dynamic = "force-dynamic"

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const order = await prisma.order.findUnique({
        where: { id },
        include: {
            restaurant: true,
            user: true,
            items: { include: { menuItem: true } },
            deliveryPartner: true
        }
    })

    if (!order) return notFound()

    // Debug log to check data
    console.log("Order Restaurant Data:", {
        id: order.restaurantId,
        name: order.restaurant.name
        // Property might be missing in type but present in DB
    })

    const steps = [
        { status: "PENDING", label: "Order Placed", icon: Package },
        { status: "PREPARING", label: "Preparing", icon: Clock },
        { status: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: Truck },
        { status: "DELIVERED", label: "Delivered", icon: CheckCircle2 },
    ]

    // Logic to determine active step
    const activeIndex = steps.findIndex(s => s.status === order.status)
    // For demo, if PREPARING (index 1), steps 0 and 1 are active.

    const currentStepIndex = activeIndex === -1 ? 1 : activeIndex // Default to Preparing for demo

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Track Order #{order.id.slice(-6)}</h1>

            {/* Live Order Tracking Component */}
            <LiveOrderTracking
                orderId={order.id}
                initialStatus={order.status}
                estimatedDelivery={order.deliveryTime ? `${order.deliveryTime} mins` : "30-45 mins"}
                restaurant={{
                    name: order.restaurant.name,
                    address: order.restaurant.address,
                    phone: order.restaurant.phone || undefined,
                    lat: order.restaurant.latitude,
                    lng: order.restaurant.longitude
                }}
                deliveryAddress={order.deliveryAddress || order.user?.address || "Delivery Location"}
                userLocation={{
                    lat: order.deliveryLat || order.user.latitude || 13.0850,
                    lng: order.deliveryLng || order.user.longitude || 80.2100,
                }}
                driver={order.deliveryPartner ? {
                    id: order.deliveryPartner.id,
                    name: order.deliveryPartner.name,
                    phone: order.deliveryPartner.phone,
                    rating: order.deliveryPartner.rating,
                    currentLocation: order.deliveryPartner.currentLat && order.deliveryPartner.currentLng ? {
                        lat: order.deliveryPartner.currentLat,
                        lng: order.deliveryPartner.currentLng
                    } : undefined
                } : null}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Order Summary */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                    <h3 className="font-bold text-lg border-b pb-2">Order Details</h3>
                    <h4 className="font-bold text-gray-800">{order.restaurant.name}</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                        {order.items.map(item => (
                            <div key={item.id} className="flex justify-between">
                                <span>{item.quantity}x {item.menuItem.name}</span>
                                <span>{formatPrice(item.price * item.quantity)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Feedback */}
                {order.status === "DELIVERED" && (
                    <div className="flex flex-col">
                        <OrderFeedback orderId={order.id} orderStatus={order.status} />
                    </div>
                )}
            </div>
        </div>
    )
}
