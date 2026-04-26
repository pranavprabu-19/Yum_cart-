"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

// expire time: 24 hours
const SESSION_DURATION = 24 * 60 * 60 * 1000

export async function registerDriver(formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const phone = formData.get("phone") as string

    if (!name || !email || !password || !phone) {
        return { error: "Missing fields" }
    }

    // Check if exists
    const existing = await prisma.deliveryPartner.findUnique({
        where: { email }
    })
    if (existing) {
        return { error: "Email already registered" }
    }

    await prisma.deliveryPartner.create({
        data: {
            name,
            email,
            password, // In a real app, hash this!
            phone,
            status: "OFFLINE"
        }
    })

    return { success: true }
}

export async function loginDriver(formData: FormData) {
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    const driver = await prisma.deliveryPartner.findUnique({
        where: { email }
    })

    if (!driver || driver.password !== password) {
        return { error: "Invalid credentials" }
    }

    // Set cookie
    const cookieStore = await cookies()
    cookieStore.set("driver_session", driver.id, {
        httpOnly: true,
        expires: Date.now() + SESSION_DURATION,
        secure: process.env.NODE_ENV === "production",
        path: "/",
    })

    revalidatePath("/driver")
    return { success: true }
}

export async function logoutDriver() {
    const cookieStore = await cookies()
    cookieStore.delete("driver_session")
    redirect("/driver")
}

export async function getDriverSession() {
    const cookieStore = await cookies()
    const driverId = cookieStore.get("driver_session")?.value
    if (!driverId) return null

    const driver = await prisma.deliveryPartner.findUnique({
        where: { id: driverId }
    })
    return driver
}

export async function updateDriverStatus(status: string) {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: { status }
    })

    revalidatePath("/driver")
}

export async function submitOnboarding(data: { vehicle: any, documents: any }) {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: {
            vehicleDetails: JSON.stringify(data.vehicle),
            documents: JSON.stringify(data.documents),
            isVerified: false // Ensure status flow is triggered
        }
    })

    revalidatePath("/driver")
}

export async function updateDriverLocation(latitude: number, longitude: number) {
    "use server"
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: {
            currentLat: latitude,
            currentLng: longitude,
            updatedAt: new Date()
        }
    })

    return { success: true }
}

export async function verifyDriver() {
    const driver = await getDriverSession()
    if (!driver) throw new Error("Unauthorized")

    await prisma.deliveryPartner.update({
        where: { id: driver.id },
        data: { isVerified: true }
    })

    revalidatePath("/driver")
}
