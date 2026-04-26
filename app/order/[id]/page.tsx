import prisma from "@/lib/prisma"
import MapContainer from "@/components/map-container"
import LiveTrackingMap from "@/components/live-tracking-map"
import { CheckCircle2, Package, Truck, Clock } from "lucide-react"
import { notFound } from "next/navigation"
import { formatPrice } from "@/lib/utils"
import OrderStatusControls from "@/components/order-status-controls"
import dynamicImport from "next/dynamic"

// Lazy load QR Code as it depends on 'react-qr-code'
const UPIQRCode = dynamicImport(() => import("@/components/upi-qr-code").then(mod => mod.UPIQRCode), {
    loading: () => <div className="h-64 bg-gray-50 rounded-xl animate-pulse" />
})
import OrderTimeline from "@/components/orders/order-timeline"
import DriverContact from "@/components/orders/driver-contact"
import OrderFeedback from "@/components/orders/order-feedback"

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
        <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <h1 className="text-3xl font-bold text-gray-900">Track Order #{order.id.slice(-6)}</h1>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-8 relative">
                            {/* Progress Bar Line */}
                            <div className="absolute left-0 top-5 w-full h-1 bg-gray-100 -z-10"></div>
                            <div className="absolute left-0 top-5 h-1 bg-orange-600 transition-all duration-1000 -z-10" style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}></div>

                            {steps.map((step, idx) => {
                                const Icon = step.icon
                                const isActive = idx <= currentStepIndex
                                const isCompleted = idx < currentStepIndex

                                return (
                                    <div key={idx} className="flex flex-col items-center gap-2 bg-white px-2">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isActive ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-400"}`}>
                                            {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <Icon className="h-5 w-5" />}
                                        </div>
                                        <span className={`text-xs font-medium ${isActive ? "text-orange-600" : "text-gray-500"}`}>{step.label}</span>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="bg-orange-50 p-4 rounded-lg flex items-center gap-4 border border-orange-100">
                            <div className="bg-white p-2 rounded-full shadow-sm">
                                <Truck className="h-6 w-6 text-orange-600" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Estimated Delivery</h4>
                                <p className="text-sm text-gray-600">35-45 minutes</p>
                            </div>
                        </div>
                    </div>

                    <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-sm border border-gray-100 z-0 relative">
                        {order.deliveryPartnerId ? (
                            <LiveTrackingMap
                                restaurant={{
                                    lat: order.restaurant.latitude || 12.9716,
                                    lng: order.restaurant.longitude || 77.5946,
                                    name: order.restaurant.name
                                }}
                                user={{
                                    lat: order.deliveryLat || order.user.latitude || 13.0850,
                                    lng: order.deliveryLng || order.user.longitude || 80.2100,
                                    address: order.deliveryAddress || order.user.address || "Delivery Location"
                                }}
                                orderId={order.id}
                                createdAt={order.createdAt.toISOString()}
                            />
                        ) : (
                            <MapContainer
                                restaurant={{
                                    lat: order.restaurant.latitude || 12.9716,
                                    lng: order.restaurant.longitude || 77.5946,
                                    name: order.restaurant.name
                                }}
                                user={{
                                    lat: order.deliveryLat || order.user.latitude || 13.0850,
                                    lng: order.deliveryLng || order.user.longitude || 80.2100,
                                    address: order.deliveryAddress || order.user.address || "Delivery Location"
                                }}
                                orderId={order.id}
                                createdAt={order.createdAt.toISOString()}
                            />
                        )}
                    </div>

                    <OrderTimeline order={order} />

                    <OrderStatusControls orderId={order.id} currentStatus={order.status} />
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <DriverContact driver={order.deliveryPartner} />

                    {order.status === "DELIVERED" && (
                        <OrderFeedback orderId={order.id} orderStatus={order.status} />
                    )}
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
                        <div className="border-t pt-2 flex justify-between font-bold text-gray-900 mt-2">
                            <span>Total Paid</span>
                            <span>{formatPrice(order.total)}</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-4">
                            Delivery Address: {order.deliveryAddress || order.user?.address || "Pickup"}
                        </div>
                    </div>

                    {/* Payment QR Code */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-lg border-b pb-2 mb-4">Pay with GPay / UPI</h3>

                        <UPIQRCode
                            upiId={(order.restaurant as any).upiId || "paytmqr2810050501011576@paytm"}
                            name={order.restaurant.name}
                            amount={order.total}
                            note={`Order #${order.id.slice(-6)}`}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
