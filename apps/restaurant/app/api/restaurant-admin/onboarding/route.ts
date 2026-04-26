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

        // Validate required fields
        const requiredFields = ["name", "phone", "email", "address", "city", "state", "pincode", "panNumber", "fssaiLicense", "upiId", "bankAccountName", "bankAccountNo", "bankName", "bankIfsc"]
        
        for (const field of requiredFields) {
            if (!data[field]) {
                return NextResponse.json({ error: `${field} is required` }, { status: 400 })
            }
        }

        // Create restaurant
        const restaurant = await prisma.restaurant.create({
            data: {
                name: data.name,
                description: data.description || null,
                phone: data.phone,
                email: data.email,
                website: data.website || null,
                cuisine: data.cuisine?.join(",") || "Multi-cuisine",
                restaurantType: data.restaurantType || "RESTAURANT",
                
                // Address
                address: data.address,
                addressLine2: data.addressLine2 || null,
                city: data.city,
                state: data.state,
                pincode: data.pincode,
                latitude: data.latitude || 12.9716,
                longitude: data.longitude || 77.5946,
                deliveryRadius: data.deliveryRadius || 10,
                
                // Legal
                gstin: data.gstin || null,
                panNumber: data.panNumber,
                fssaiLicense: data.fssaiLicense,
                fssaiExpiry: data.fssaiExpiry ? new Date(data.fssaiExpiry) : null,
                tradeLicense: data.tradeLicense || null,
                
                // Payment
                upiId: data.upiId,
                bankAccountName: data.bankAccountName,
                bankAccountNo: data.bankAccountNo,
                bankName: data.bankName,
                bankIfsc: data.bankIfsc,
                bankBranch: data.bankBranch || null,
                
                // Operations
                openTime: data.openTime || "09:00",
                closeTime: data.closeTime || "22:00",
                workingDays: data.workingDays?.join(",") || "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
                avgPrepTime: data.avgPrepTime || 30,
                minOrderAmount: data.minOrderAmount || 100,
                hasDineIn: data.hasDineIn || false,
                hasTakeaway: data.hasTakeaway || true,
                hasDelivery: data.hasDelivery || true,
                
                // Status
                status: "PENDING", // Requires admin approval
                isOpen: false
            }
        })

        // Link user as restaurant admin
        await prisma.restaurantAdmin.create({
            data: {
                userId: session.user.id,
                restaurantId: restaurant.id,
                role: "OWNER"
            }
        })

        // Update user role if not already RESTAURANT_ADMIN
        await prisma.user.update({
            where: { id: session.user.id },
            data: { role: "RESTAURANT_ADMIN" }
        })

        console.log(`[RESTAURANT ONBOARDING] New restaurant registered: ${restaurant.name} by user ${session.user.id}`)

        return NextResponse.json({
            success: true,
            restaurant: {
                id: restaurant.id,
                name: restaurant.name,
                status: restaurant.status
            },
            message: "Restaurant registered successfully! Pending admin approval."
        })

    } catch (error: any) {
        console.error("Restaurant onboarding error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to register restaurant" },
            { status: 500 }
        )
    }
}
