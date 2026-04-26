import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371 // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1)
    const dLon = deg2rad(lon2 - lon1)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const d = R * c // Distance in km
    return Number(d.toFixed(1))
}

function deg2rad(deg: number): number {
    return deg * (Math.PI / 180)
}

export async function GET(request: NextRequest) {
    try {
        const session = await auth()
        const userEmail = session?.user?.email
        if (!userEmail) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const user = await prisma.user.findUnique({
            where: { email: userEmail },
            select: { id: true, role: true }
        })

        const isPlatformAdmin = user?.role === "ADMIN"

        // Verify user is a restaurant admin or platform admin
        const restaurantAdmin = await prisma.restaurantAdmin.findFirst({
            where: { userId: user?.id || "" },
            include: { restaurant: true }
        })

        if (!restaurantAdmin && !isPlatformAdmin) {
            return NextResponse.json({ error: "Not a restaurant admin" }, { status: 403 })
        }

        let restaurant: {
            id: string
            name: string
            latitude: number | null
            longitude: number | null
        } | null = restaurantAdmin?.restaurant

        // If platform admin and no specific restaurant admin mapping, get restaurant from orderId
        if (!restaurant) {
            const orderId = request.nextUrl.searchParams.get("orderId")
            if (orderId) {
                const order = await prisma.order.findUnique({
                    where: { id: orderId },
                    include: { restaurant: true }
                })
                if (order) {
                    restaurant = order.restaurant
                }
            }
        }

        if (!restaurant) {
            return NextResponse.json({ error: "Could not determine restaurant location" }, { status: 400 })
        }

        // Get all available, verified drivers
        const drivers = await prisma.deliveryPartner.findMany({
            where: {
                status: "AVAILABLE",
                isVerified: true
            },
            select: {
                id: true,
                name: true,
                phone: true,
                rating: true,
                totalDeliveries: true,
                currentLat: true,
                currentLng: true
            }
        })

        // Calculate distance from restaurant to each driver and enrich driver data
        const driversWithDistance = drivers.map(driver => {
            let distance: number | null = null

            // Calculate distance if both restaurant and driver have location data
            if (
                restaurant.latitude &&
                restaurant.longitude &&
                driver.currentLat &&
                driver.currentLng
            ) {
                distance = calculateDistance(
                    restaurant.latitude,
                    restaurant.longitude,
                    driver.currentLat,
                    driver.currentLng
                )
            }

            return {
                ...driver,
                distance
            }
        })

        // Sort by distance (nearest first), then by rating if distance unavailable
        const sortedDrivers = driversWithDistance.sort((a, b) => {
            // If both have distance, sort by distance
            if (a.distance !== null && b.distance !== null) {
                return a.distance - b.distance
            }
            // If only one has distance, prioritize it
            if (a.distance !== null && b.distance === null) return -1
            if (a.distance === null && b.distance !== null) return 1
            // If neither has distance, sort by rating (highest first)
            return b.rating - a.rating
        })

        return NextResponse.json({
            success: true,
            drivers: sortedDrivers,
            restaurant: {
                id: restaurant.id,
                name: restaurant.name,
                latitude: restaurant.latitude,
                longitude: restaurant.longitude
            }
        })

    } catch (error: unknown) {
        console.error("Error fetching available drivers:", error)
        const message = error instanceof Error ? error.message : "Failed to fetch available drivers"
        return NextResponse.json(
            { error: message },
            { status: 500 }
        )
    }
}
