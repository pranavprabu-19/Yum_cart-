import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const data = await request.json()
        const { itemId, name, description, price, category, isVeg, isVegan, isJain, spiceLevel, preparationTime, available } = data

        if (!itemId) {
            return NextResponse.json({ error: "Item ID is required" }, { status: 400 })
        }

        // Get the menu item to find its restaurant
        const menuItem = await prisma.menuItem.findUnique({
            where: { id: itemId },
            select: { restaurantId: true }
        })

        if (!menuItem) {
            return NextResponse.json({ error: "Menu item not found" }, { status: 404 })
        }

        // Verify user has access to this restaurant
        const prismaAny = prisma as any
        let restaurantAdmin = null
        
        if (prismaAny.restaurantAdmin) {
            restaurantAdmin = await prismaAny.restaurantAdmin.findFirst({
                where: { 
                    userId: session.user.id,
                    restaurantId: menuItem.restaurantId
                }
            })
        }

        // Also check if user has RESTAURANT_ADMIN role
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        })

        if (!restaurantAdmin && user?.role !== "RESTAURANT_ADMIN") {
            return NextResponse.json({ error: "Not authorized to manage this restaurant" }, { status: 403 })
        }

        // Update menu item
        const updatedItem = await prisma.menuItem.update({
            where: { id: itemId },
            data: {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description: description || null }),
                ...(price !== undefined && { price: parseFloat(price) }),
                ...(category !== undefined && { category }),
                ...(isVeg !== undefined && { isVeg }),
                ...(isVegan !== undefined && { isVegan }),
                ...(isJain !== undefined && { isJain }),
                ...(spiceLevel !== undefined && { spiceLevel }),
                ...(preparationTime !== undefined && { preparationTime: preparationTime ? parseInt(preparationTime) : null }),
                ...(available !== undefined && { available })
            }
        })

        console.log(`[MENU] Item updated: ${updatedItem.name}`)

        return NextResponse.json({
            success: true,
            item: {
                id: updatedItem.id,
                name: updatedItem.name,
                description: updatedItem.description,
                price: updatedItem.price,
                image: updatedItem.image,
                isVeg: updatedItem.isVeg,
                isVegan: updatedItem.isVegan,
                isJain: updatedItem.isJain,
                spiceLevel: updatedItem.spiceLevel,
                category: updatedItem.category,
                subcategory: updatedItem.subcategory,
                tags: updatedItem.tags,
                available: updatedItem.available,
                preparationTime: updatedItem.preparationTime,
                calories: updatedItem.calories,
                allergens: updatedItem.allergens,
                servingSize: updatedItem.servingSize,
                variants: updatedItem.variants,
                addons: updatedItem.addons
            }
        })

    } catch (error: any) {
        console.error("Menu update error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to update menu item" },
            { status: 500 }
        )
    }
}
