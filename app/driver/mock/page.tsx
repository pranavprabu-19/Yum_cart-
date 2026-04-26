"use client"

import { useState } from "react"
import { OrderRequestCardUI } from "@/components/driver/order-request-card"
import { DeliveryFlowUI } from "@/components/driver/delivery-flow"
import { Button } from "@/components/ui/button"

const MOCK_ORDER_REQUEST = {
    id: "order_12345",
    deliveryFee: 50,
    estimatedEarnings: 65,
    total: 450,
    distance: 4.2,
    toRestaurant: 1.5,
    toCustomer: 2.7,
    status: "PENDING",
    isPriority: true,
    createdAt: new Date().toISOString(),
    restaurant: {
        name: "Tasty Bytes Pizza",
        address: "123 Tech Park, Bangalore",
        phone: "9999999999"
    },
    user: {
        name: "Rahul M.",
        phone: "8888888888"
    },
    deliveryAddress: "456 Developer Lane, Indiranagar"
}

const MOCK_ACTIVE_ORDER_PICKUP = {
    ...MOCK_ORDER_REQUEST,
    id: "Active_Pickup_123",
    status: "ACCEPTED", // or PREPARING
    driverEarnings: 65,
    pickupCode: "1234"
}

const MOCK_ACTIVE_ORDER_DELIVERY = {
    ...MOCK_ACTIVE_ORDER_PICKUP,
    id: "Active_Delivery_456",
    status: "PICKED_UP", // Not ACCEPTED/PREPARING -> implies OUT_FOR_DELIVERY logic in isPickup check
    driverEarnings: 65,
    deliveryPin: "5678"
}

export default function DriverMockPage() {
    const [view, setView] = useState<"REQUEST" | "PICKUP" | "DELIVERY">("REQUEST")
    const [loading, setLoading] = useState(false)
    const [code, setCode] = useState("")
    const [isSuccess, setIsSuccess] = useState(false)

    // Helper to simulate API call
    const simulateAction = async () => {
        setLoading(true)
        await new Promise(r => setTimeout(r, 1500))
        setLoading(false)
        return true
    }

    const handleAcceptMock = async () => {
        await simulateAction()
        alert("Order Accepted! Moving to Pickup view...")
        setView("PICKUP")
    }

    const handleVerifyMock = async () => {
        setLoading(true)
        await new Promise(r => setTimeout(r, 1000))
        if (view === "PICKUP" && code !== "1234") {
            alert("Wrong Code! Try 1234")
            setLoading(false)
            return
        }
        if (view === "DELIVERY" && code !== "5678") {
            alert("Wrong PIN! Try 5678")
            setLoading(false)
            return
        }

        setIsSuccess(true)
        setTimeout(() => {
            setIsSuccess(false)
            setLoading(false)
            setCode("")
            if (view === "PICKUP") {
                setView("DELIVERY")
            } else {
                alert("Order Completed! You earned ₹65")
                setView("REQUEST")
            }
        }, 1000)
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white p-4 pb-20 font-sans selection:bg-orange-500/30">
            <div className="max-w-md mx-auto space-y-8">

                <div className="bg-gray-900 border border-white/10 p-4 rounded-xl shadow-sm text-center space-y-2">
                    <h1 className="text-xl font-bold">Driver Flow Mock</h1>
                    <p className="text-gray-500 text-sm">Preview the different states of the delivery process.</p>

                    <div className="flex gap-2 justify-center mt-4">
                        <Button
                            variant={view === "REQUEST" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setView("REQUEST")}
                        >
                            Request
                        </Button>
                        <Button
                            variant={view === "PICKUP" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setView("PICKUP")}
                        >
                            Pickup
                        </Button>
                        <Button
                            variant={view === "DELIVERY" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setView("DELIVERY")}
                        >
                            Delivery
                        </Button>
                    </div>
                </div>

                <div className="relative">
                    {view === "REQUEST" && (
                        <div className="space-y-4">
                            <div className="text-center text-xs text-gray-400 uppercase tracking-widest">Incoming Request</div>
                            <OrderRequestCardUI
                                order={MOCK_ORDER_REQUEST}
                                timeAgo={2}
                                onAccept={handleAcceptMock}
                                loading={loading}
                                earningsPerKm={(MOCK_ORDER_REQUEST.estimatedEarnings / MOCK_ORDER_REQUEST.distance).toFixed(2)}
                                estimatedEarnings={MOCK_ORDER_REQUEST.estimatedEarnings}
                                distance={MOCK_ORDER_REQUEST.distance}
                                toRestaurant={MOCK_ORDER_REQUEST.toRestaurant}
                                toCustomer={MOCK_ORDER_REQUEST.toCustomer}
                            />
                        </div>
                    )}

                    {view === "PICKUP" && (
                        <div className="space-y-4">
                            <div className="text-center text-xs text-gray-400 uppercase tracking-widest">Active Order - Pickup Phase</div>
                            <DeliveryFlowUI
                                order={MOCK_ACTIVE_ORDER_PICKUP}
                                isPickup={true}
                                driverEarnings={65}
                                distance={1.5}
                                code={code}
                                setCode={setCode}
                                loading={loading}
                                showSuccess={isSuccess}
                                onVerify={handleVerifyMock}
                                onNavigate={() => alert("Launching Navigation...")}
                                onCall={() => alert("Calling Restaurant...")}
                            />
                        </div>
                    )}

                    {view === "DELIVERY" && (
                        <div className="space-y-4">
                            <div className="text-center text-xs text-gray-400 uppercase tracking-widest">Active Order - Delivery Phase</div>
                            <DeliveryFlowUI
                                order={MOCK_ACTIVE_ORDER_DELIVERY}
                                isPickup={false} // Renders green delivery UI
                                driverEarnings={65}
                                distance={2.7}
                                code={code}
                                setCode={setCode}
                                loading={loading}
                                showSuccess={isSuccess}
                                onVerify={handleVerifyMock}
                                onNavigate={() => alert("Launching Navigation...")}
                                onCall={() => alert("Calling Customer...")}
                                onWhatsApp={() => alert("Opening WhatsApp...")}
                                onNotify={() => alert("Notification Sent!")}
                            />
                        </div>
                    )}
                </div>

                <div className="text-center text-xs text-gray-400 p-8">
                    Mock Environment • No Backend Required
                </div>
            </div>
        </div>
    )
}
