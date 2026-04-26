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

        const { restaurantId, name, description, price, category, isVeg, isVegan, isJain, spiceLevel, preparationTime, available } = data

        if (!restaurantId || !name || price === undefined) {
            return NextResponse.json({ error: "Restaurant ID, name, and price are required" }, { status: 400 })
        }

        // Verify user has access to this restaurant
        const prismaAny = prisma as any
        let restaurantAdmin = null
        
        if (prismaAny.restaurantAdmin) {
            restaurantAdmin = await prismaAny.restaurantAdmin.findFirst({
                where: { 
                    userId: session.user.id,
                    restaurantId: restaurantId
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

        // Create menu item
        const menuItem = await prisma.menuItem.create({
            data: {
                restaurantId,
                name,
                description: description || null,
                price: parseFloat(price),
                category: category || "Main Course",
                isVeg: isVeg ?? true,
                isVegan: isVegan ?? false,
                isJain: isJain ?? false,
                spiceLevel: spiceLevel ?? 2,
                preparationTime: preparationTime ? parseInt(preparationTime) : null,
                available: available ?? true
            }
        })

        console.log(`[MENU] New item added: ${name} to restaurant ${restaurantId}`)

        return NextResponse.json({
            success: true,
            item: {
                id: menuItem.id,
                name: menuItem.name,
                description: menuItem.description,
                price: menuItem.price,
                image: menuItem.image,
                isVeg: menuItem.isVeg,
                isVegan: menuItem.isVegan,
                isJain: menuItem.isJain,
                spiceLevel: menuItem.spiceLevel,
                category: menuItem.category,
                subcategory: menuItem.subcategory,
                tags: menuItem.tags,
                available: menuItem.available,
                preparationTime: menuItem.preparationTime,
                calories: menuItem.calories,
                allergens: menuItem.allergens,
                servingSize: menuItem.servingSize,
                variants: menuItem.variants,
                addons: menuItem.addons
            }
        })

    } catch (error: any) {
        console.error("Menu add error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to add menu item" },
            { status: 500 }
        )
    }
}
