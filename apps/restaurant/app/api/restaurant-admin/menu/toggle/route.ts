import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { itemId, available } = await request.json()

        if (!itemId) {
            return NextResponse.json({ error: "Item ID required" }, { status: 400 })
        }

        // Verify user has access to this menu item
        const restaurantAdmin = await prisma.restaurantAdmin.findFirst({
            where: { userId: session.user.id }
        })

        if (!restaurantAdmin) {
            return NextResponse.json({ error: "Not a restaurant admin" }, { status: 403 })
        }

        const menuItem = await prisma.menuItem.findUnique({
            where: { id: itemId }
        })

        if (!menuItem || menuItem.restaurantId !== restaurantAdmin.restaurantId) {
            return NextResponse.json({ error: "Item not found" }, { status: 404 })
        }

        // Update availability
        const updatedItem = await prisma.menuItem.update({
            where: { id: itemId },
            data: { available }
        })

        return NextResponse.json({ success: true, item: updatedItem })

    } catch (error: any) {
        console.error("Menu toggle error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to update item" },
            { status: 500 }
        )
    }
}
