import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

export async function PUT(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const body = await request.json()
        const { restaurantId, ...updateData } = body

        if (!restaurantId) {
            return NextResponse.json({ error: "Restaurant ID required" }, { status: 400 })
        }

        // Verify user has permission to update this restaurant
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
            return NextResponse.json({ error: "Unauthorized - Not a restaurant admin" }, { status: 403 })
        }

        // Update restaurant settings
        const updatedRestaurant = await prisma.restaurant.update({
            where: { id: restaurantId },
            data: {
                name: updateData.name,
                description: updateData.description || null,
                phone: updateData.phone || null,
                email: updateData.email || null,
                website: updateData.website || null,
                address: updateData.address,
                addressLine2: updateData.addressLine2 || null,
                city: updateData.city || null,
                state: updateData.state || null,
                pincode: updateData.pincode || null,
                country: updateData.country || "India",
                gstin: updateData.gstin || null,
                panNumber: updateData.panNumber || null,
                fssaiLicense: updateData.fssaiLicense || null,
                upiId: updateData.upiId || null,
                bankAccountName: updateData.bankAccountName || null,
                bankAccountNo: updateData.bankAccountNo || null,
                bankName: updateData.bankName || null,
                bankIfsc: updateData.bankIfsc || null,
                bankBranch: updateData.bankBranch || null,
                openTime: updateData.openTime || "09:00",
                closeTime: updateData.closeTime || "22:00",
                workingDays: updateData.workingDays || "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
                isOpen: updateData.isOpen !== undefined ? updateData.isOpen : true,
                autoAcceptOrders: updateData.autoAcceptOrders !== undefined ? updateData.autoAcceptOrders : false,
                avgPrepTime: updateData.avgPrepTime || 30,
                minOrderAmount: updateData.minOrderAmount || 100,
                maxOrderAmount: updateData.maxOrderAmount || null,
                deliveryRadius: updateData.deliveryRadius || 10,
                cuisine: updateData.cuisine || null,
                restaurantType: updateData.restaurantType || "RESTAURANT",
                hasDineIn: updateData.hasDineIn !== undefined ? updateData.hasDineIn : false,
                hasTakeaway: updateData.hasTakeaway !== undefined ? updateData.hasTakeaway : true,
                hasDelivery: updateData.hasDelivery !== undefined ? updateData.hasDelivery : true
            }
        })

        return NextResponse.json({
            success: true,
            restaurant: updatedRestaurant,
            message: "Settings updated successfully"
        })

    } catch (error: any) {
        console.error("Settings update error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to update settings" },
            { status: 500 }
        )
    }
}
