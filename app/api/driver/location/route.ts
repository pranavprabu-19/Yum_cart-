import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

// GET: Get driver location for an order
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const orderId = searchParams.get("orderId")

        if (!orderId) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 })
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                deliveryPartner: {
                    select: {
                        id: true,
                        name: true,
                        currentLat: true,
                        currentLng: true,
                        phone: true
                    }
                }
            }
        })

        if (!order || !order.deliveryPartner) {
            return NextResponse.json({ 
                driver: null,
                message: "No driver assigned yet" 
            })
        }

        // If driver location is not set, return null
        if (!order.deliveryPartner.currentLat || !order.deliveryPartner.currentLng) {
            return NextResponse.json({
                driver: null,
                message: "Driver location not available"
            })
        }

        return NextResponse.json({
            driver: {
                id: order.deliveryPartner.id,
                name: order.deliveryPartner.name,
                lat: order.deliveryPartner.currentLat,
                lng: order.deliveryPartner.currentLng,
                phone: order.deliveryPartner.phone
            }
        })
    } catch (error) {
        console.error("Error fetching driver location:", error)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
