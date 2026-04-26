import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()

        if (!email) {
            return NextResponse.json(
                { error: "Email is required" },
                { status: 400 }
            )
        }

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

        const isAdmin = user.role === "ADMIN"

        // Log admin access attempts for security
        console.log(`[ADMIN ACCESS] ${isAdmin ? "✓" : "✗"} ${email} attempted admin login at ${new Date().toISOString()}`)

        return NextResponse.json({
            isAdmin,
            message: isAdmin 
                ? "Admin access verified" 
                : "This account does not have admin privileges"
        })

    } catch (error: any) {
        console.error("Admin verify role error:", error)
        return NextResponse.json(
            { error: "Failed to verify role" },
            { status: 500 }
        )
    }
}
