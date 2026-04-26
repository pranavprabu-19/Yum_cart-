import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"

// Secret key for first admin setup (change this in production!)
const ADMIN_SETUP_KEY = process.env.ADMIN_SETUP_KEY || "yumcart-admin-2024"

export async function POST(request: NextRequest) {
    try {
        const { email, setupKey } = await request.json()

        // Method 1: Use setup key for initial admin
        if (setupKey === ADMIN_SETUP_KEY) {
            const user = await prisma.user.update({
                where: { email },
                data: { role: "ADMIN" }
            })
            
            return NextResponse.json({
                success: true,
                message: `${user.name} is now an admin!`
            })
        }

        // Method 2: Existing admin can make others admin
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const currentUser = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { role: true }
        })

        if (currentUser?.role !== "ADMIN") {
            return NextResponse.json({ error: "Admin access required" }, { status: 403 })
        }

        const user = await prisma.user.update({
            where: { email },
            data: { role: "ADMIN" }
        })

        return NextResponse.json({
            success: true,
            message: `${user.name} is now an admin!`
        })

    } catch (error: any) {
        console.error("Make admin error:", error)
        
        if (error.code === "P2025") {
            return NextResponse.json({ error: "User not found" }, { status: 404 })
        }
        
        return NextResponse.json(
            { error: error.message || "Failed to update user role" },
            { status: 500 }
        )
    }
}
