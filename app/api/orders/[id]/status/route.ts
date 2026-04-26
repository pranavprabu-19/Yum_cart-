import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                deliveryPartner: true,
                restaurant: {
                    select: {
                        name: true,
                        address: true
                    }
                }
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        // Calculate ETA based on status
        let eta = null
        const now = new Date()
        
        if (order.status === "PREPARING") {
            const prepTime = 15 // minutes
            const deliveryTime = 20 // minutes
            const etaDate = new Date(now.getTime() + (prepTime + deliveryTime) * 60000)
            eta = etaDate.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
        } else if (order.status === "READY" || order.status === "PICKED_UP") {
            const deliveryTime = 15 // minutes
            const etaDate = new Date(now.getTime() + deliveryTime * 60000)
            eta = etaDate.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })
        }

        // Format driver info
        const driver = order.deliveryPartner ? {
            id: order.deliveryPartner.id,
            name: order.deliveryPartner.name,
            phone: order.deliveryPartner.phone,
            photo: order.deliveryPartner.photo,
            rating: order.deliveryPartner.rating,
            vehicleNumber: order.deliveryPartner.vehicleNumber,
            currentLocation: order.deliveryPartner.currentLat && order.deliveryPartner.currentLng ? {
                lat: order.deliveryPartner.currentLat,
                lng: order.deliveryPartner.currentLng
            } : null
        } : null

        // Get status description
        const statusDescriptions: Record<string, string> = {
            "PENDING": "Your order has been received",
            "CONFIRMED": "Restaurant has confirmed your order",
            "PREPARING": "Your food is being prepared",
            "READY": "Order is ready for pickup",
            "PICKED_UP": "Driver is on the way",
            "DELIVERED": "Order delivered successfully",
            "CANCELLED": "Order was cancelled"
        }

        return NextResponse.json({
            status: order.status,
            description: statusDescriptions[order.status] || "Processing",
            eta,
            driver,
            restaurant: order.restaurant,
            deliveryAddress: order.deliveryAddress,
            updatedAt: order.updatedAt
        })

    } catch (error: any) {
        console.error("Order status API Error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to get order status" },
            { status: 500 }
        )
    }
}
