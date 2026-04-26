import { NextResponse } from "next/server"
import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await auth()
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { id } = await params

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                deliveryPartner: true,
                user: true
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        // Ensure only the order owner can view it
        if (order.user.email !== session.user.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
        }

        let driver = null
        if (order.deliveryPartner) {
            driver = {
                id: order.deliveryPartner.id,
                name: order.deliveryPartner.name,
                phone: order.deliveryPartner.phone,
                rating: order.deliveryPartner.rating,
                currentLocation: order.deliveryPartner.currentLat && order.deliveryPartner.currentLng ? {
                    lat: order.deliveryPartner.currentLat,
                    lng: order.deliveryPartner.currentLng
                } : undefined
            }
        }

        return NextResponse.json({
            status: order.status,
            description: `Order is currently ${order.status.toLowerCase()}`,
            eta: order.deliveryTime ? `${order.deliveryTime} mins` : "30-45 mins",
            driver
        })

    } catch (error) {
        console.error("Error fetching order status:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
