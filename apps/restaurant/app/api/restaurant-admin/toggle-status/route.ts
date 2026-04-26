import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const { restaurantId, isOpen } = body

        if (!restaurantId || typeof isOpen !== "boolean") {
            return NextResponse.json({ error: "Invalid request" }, { status: 400 })
        }

        // Verify user has permission
        const prismaAny = prisma as any
        const restaurantAdmins = prismaAny.restaurantAdmin
            ? await prismaAny.restaurantAdmin.findMany({
                where: {
                    userId: session.user.id,
                    restaurantId: restaurantId
                }
            })
            : []

        if (restaurantAdmins.length === 0) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
        }

        // Update restaurant status
        const updatedRestaurant = await prisma.restaurant.update({
            where: { id: restaurantId },
            data: { isOpen }
        })

        return NextResponse.json({
            success: true,
            isOpen: updatedRestaurant.isOpen
        })

    } catch (error: any) {
        console.error("Toggle status error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to toggle status" },
            { status: 500 }
        )
    }
}
