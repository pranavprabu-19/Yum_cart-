import { NextRequest, NextResponse } from "next/server"
import prisma from "@yum-cart/database"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
    try {
        const { email, password, name, phone } = await request.json()

        // Validation
        if (!email || !password || !name || !phone) {
            return NextResponse.json(
                { error: "All fields are required" },
                { status: 400 }
            )
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: "Password must be at least 6 characters" },
                { status: 400 }
            )
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        })

        if (existingUser) {
            // If user exists but is not a restaurant admin, update their role
            if (existingUser.role !== "RESTAURANT_ADMIN") {
                await prisma.user.update({
                    where: { email },
                    data: { role: "RESTAURANT_ADMIN" }
                })

                return NextResponse.json({
                    success: true,
                    message: "Account upgraded to restaurant partner. Please sign in."
                })
            }

            return NextResponse.json(
                { error: "An account with this email already exists" },
                { status: 400 }
            )
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Create new user with RESTAURANT_ADMIN role
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                phone,
                role: "RESTAURANT_ADMIN"
            }
        })

        console.log(`[RESTAURANT ADMIN] New registration: ${email} at ${new Date().toISOString()}`)

        return NextResponse.json({
            success: true,
            message: "Registration successful! Please sign in to add your restaurant.",
            userId: user.id
        })

    } catch (error: any) {
        console.error("Restaurant admin register error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to register" },
            { status: 500 }
        )
    }
}
