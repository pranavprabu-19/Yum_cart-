"use server"

import { auth, signIn, signOut } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import bcrypt from "bcryptjs"
import { AuthError } from "next-auth"

export async function getDriverSession() {
    try {
        const session = await auth()
        if (!session?.user?.email) return null

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true, name: true, email: true, role: true, phone: true, password: true },
        })

        if (!user || (user.role !== "DRIVER" && user.role !== "RIDER")) return null

        // Fetch from DeliveryPartner table instead of User for driver specific fields
        let driver = await prisma.deliveryPartner.findUnique({
            where: { email: session.user.email },
            select: {
                id: true,
                email: true,
                name: true,
                status: true,
                isVerified: true,
                currentLat: true,
                currentLng: true,
                documents: true,
                vehicleDetails: true,
                rating: true,
                totalEarnings: true,
                totalDeliveries: true
            }
        })

        // Keep driver session resilient: if old/seeded accounts miss DeliveryPartner row,
        // provision it once so verification flows don't drop back to login.
        if (!driver) {
            await prisma.deliveryPartner.create({
                data: {
                    email: user.email,
                    name: user.name || "Driver",
                    password: user.password || "driver-password",
                    phone: user.phone || "9999999999",
                    status: "OFFLINE",
                    isVerified: true,
                },
            })

            driver = await prisma.deliveryPartner.findUnique({
                where: { email: session.user.email },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    status: true,
                    isVerified: true,
                    currentLat: true,
                    currentLng: true,
                    documents: true,
                    vehicleDetails: true,
                    rating: true,
                    totalEarnings: true,
                    totalDeliveries: true,
                },
            })
        }

        if (!driver) return null

        return {
            ...driver,
            role: "DRIVER",
            documents: driver.documents ? true : false
        }
    } catch (error) {
        console.error("Error getting driver session:", error)
        return null
    }
}

export async function logoutDriver() {
    await signOut({ redirectTo: "/login" })
}

export async function updateDriverStatus(status: "AVAILABLE" | "BUSY" | "OFFLINE") {
    const session = await auth()
    if (!session?.user?.email) return

    // Update DeliveryPartner status (legacy-safe when DeliveryPartner row is missing).
    const updated = await prisma.deliveryPartner.updateMany({
        where: { email: session.user.email },
        data: { status }
    })

    if (updated.count > 0) return

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { email: true, name: true, phone: true, password: true, role: true }
    })

    if (!user || (user.role !== "DRIVER" && user.role !== "RIDER")) return

    try {
        await prisma.deliveryPartner.create({
            data: {
                email: user.email,
                name: user.name || "Driver",
                password: user.password || "driver-password",
                phone: user.phone || "9999999999",
                status,
                isVerified: true,
            }
        })
    } catch (error) {
        // Row might have been created concurrently by another request.
        console.warn("Driver status create fallback skipped:", error)
    }

    await prisma.deliveryPartner.updateMany({
        where: { email: session.user.email },
        data: { status }
    })
}

export async function updateDriverLocation(lat: number, lng: number) {
    const session = await auth()
    if (!session?.user?.email) return

    const result = await prisma.deliveryPartner.updateMany({
        where: { email: session.user.email },
        data: {
            currentLat: lat,
            currentLng: lng
        }
    })

    if (result.count === 0) {
        console.warn("Skipping location update: no matching delivery partner record for session user")
    }
}

export async function updateDriverVehicle(data: { type: string; plateNumber: string }) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    const normalizedPlate = data.plateNumber.trim().toUpperCase()
    if (!normalizedPlate) return { error: "Vehicle plate number is required" }

    try {
        await prisma.deliveryPartner.update({
            where: { email: session.user.email },
            data: {
                vehicleDetails: JSON.stringify({
                    type: data.type,
                    plateNumber: normalizedPlate
                })
            }
        })

        return { success: true }
    } catch (error) {
        console.error("Failed to update vehicle details:", error)
        return { error: "Failed to update vehicle details" }
    }
}

export async function submitOnboarding(data: { vehicle: Record<string, unknown>; documents: Record<string, unknown> }) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    await prisma.deliveryPartner.update({
        where: { email: session.user.email },
        data: {
            vehicleDetails: JSON.stringify(data.vehicle),
            documents: JSON.stringify(data.documents)
        }
    })

    return { success: true }
}

export async function verifyDriver() {
    const session = await auth()
    if (!session?.user?.email) return { error: "Unauthorized" }

    await prisma.deliveryPartner.update({
        where: { email: session.user.email },
        data: { isVerified: true }
    })

    return { success: true }
}

export async function loginDriver(formData: FormData) {
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    if (!email || !password) {
        return { error: "Email and password are required" }
    }

    // Check if driver exists in DeliveryPartner table
    const deliveryPartner = await prisma.deliveryPartner.findUnique({
        where: { email }
    })

    // Check if user exists in User table (required for NextAuth)
    let user = await prisma.user.findUnique({
        where: { email }
    })

    // If driver exists but not in User table, create User entry
    if (deliveryPartner && !user) {
        // Verify password against DeliveryPartner (might be plain text for legacy)
        const passwordMatches = deliveryPartner.password === password || 
            (deliveryPartner.password && await bcrypt.compare(password, deliveryPartner.password).catch(() => false))
        
        if (!passwordMatches) {
            return { error: "Invalid credentials. Please check your email and password." }
        }

        // Hash password and create User entry
        const hashedPassword = await bcrypt.hash(password, 10)
        try {
            user = await prisma.user.create({
                data: {
                    email,
                    name: deliveryPartner.name,
                    password: hashedPassword,
                    role: "DRIVER"
                }
            })
        } catch (e) {
            console.error("Error creating user for driver:", e)
            return { error: "Failed to set up driver account. Please contact support." }
        }
    }

    // If no driver or user exists, show error
    if (!deliveryPartner && !user) {
        return { error: "Driver account not found. Please register first." }
    }

    try {
        await signIn("credentials", {
            email,
            password,
            redirectTo: "/",
        })
        return { success: true }
    } catch (error: unknown) {
        // NextAuth throws redirect errors on success - this is expected
        if (
            error &&
            typeof error === "object" &&
            "message" in error &&
            typeof (error as { message?: unknown }).message === "string" &&
            (error as { message: string }).message.includes("NEXT_REDIRECT")
        ) {
            return { success: true }
        }

        if (
            error &&
            typeof error === "object" &&
            "digest" in error &&
            (error as { digest?: unknown }).digest === "NEXT_REDIRECT"
        ) {
            return { success: true }
        }

        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Invalid credentials. Please check your email and password." }
                default:
                    return { error: "Authentication failed. Please try again." }
            }
        }
        
        console.error("Login error:", error)
        return { error: "Something went wrong. Please try again." }
    }
}

export async function registerDriver(formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const phone = formData.get("phone") as string

    if (!name || !email || !password || !phone) {
        return { error: "Missing fields" }
    }

    // Check existing User
    const existingUser = await prisma.user.findUnique({
        where: { email }
    })

    if (existingUser) {
        return { error: "Email already in use" }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    try {
        // Create User for Auth
        await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: "DRIVER",
            }
        })

        // Create DeliveryPartner for Driver Stats/Status
        await prisma.deliveryPartner.create({
            data: {
                name,
                email,
                password: hashedPassword, // Store here too if needed/legacy, or just dummy
                phone,
                status: "OFFLINE"
            }
        })

        // Auto login
        await signIn("credentials", {
            email,
            password,
            redirectTo: "/",
        })

        return { success: true }
    } catch (e) {
        console.error(e)
        return { error: "Failed to register" }
    }
}
