import { NextRequest, NextResponse } from "next/server"
import prisma from "@yum-cart/database"

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 }
            )
        }

        // First, get basic user info
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                role: true,
                name: true
            }
        })

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            )
        }

        // Try to get restaurant admin relations (may fail if table doesn't exist yet)
        let restaurantAdmins: any[] = []
        try {
            // Use raw query approach to avoid TypeScript issues during transition
            const prismaAny = prisma as any
            if (prismaAny.restaurantAdmin) {
                restaurantAdmins = await prismaAny.restaurantAdmin.findMany({
                    where: { userId: user.id },
                    include: {
                        restaurant: {
                            select: {
                                id: true,
                                name: true,
                                status: true
                            }
                        }
                    }
                })
            }
        } catch (relationError) {
            // Relation table may not exist yet, ignore
            console.log("RestaurantAdmin table not ready:", relationError)
        }

        const isRestaurantAdmin = user.role === "RESTAURANT_ADMIN" || restaurantAdmins.length > 0

        // Log restaurant admin access attempts
        console.log(`[RESTAURANT ADMIN ACCESS] ${isRestaurantAdmin ? "✓" : "✗"} ${email} attempted login at ${new Date().toISOString()}`)

        return NextResponse.json({
            isRestaurantAdmin,
            restaurants: restaurantAdmins.map(ra => ({
                id: ra.restaurant.id,
                name: ra.restaurant.name,
                status: ra.restaurant.status,
                role: ra.role
            })),
            message: isRestaurantAdmin
                ? "Restaurant admin access verified"
                : "This account is not registered as a restaurant partner"
        })

    } catch (error: any) {
        console.error("Restaurant admin verify role error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to verify role" },
            { status: 500 }
        )
    }
}
