import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { revalidatePath } from "next/cache"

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

// Calculate driver earnings for an order
function calculateOrderEarnings(order: {
    deliveryFee: number
    isPriority?: boolean
}): number {
    // Base earning: 80% of delivery fee or minimum ₹30
    let earnings = Math.max(order.deliveryFee * 0.8, 30)

    // Priority orders get 20% bonus
    if (order.isPriority) {
        earnings *= 1.2
    }

    return Math.round(earnings * 100) / 100 // Round to 2 decimal places
}

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { orderId, driverId } = await request.json()

        if (!orderId || !driverId) {
            return NextResponse.json(
                { error: "Order ID and driver ID are required" },
                { status: 400 }
            )
        }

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

        // Get order and verify it belongs to this restaurant
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                restaurant: true,
                user: true
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        if (!isPlatformAdmin && restaurantAdmin && order.restaurantId !== restaurantAdmin.restaurantId) {
            return NextResponse.json(
                { error: "Order does not belong to your restaurant" },
                { status: 403 }
            )
        }

        // Validate order status - must be PREPARING or READY and have no assigned driver
        if (order.status !== "PREPARING" && order.status !== "READY") {
            return NextResponse.json(
                { error: `Cannot assign driver to order with status: ${order.status}. Order must be PREPARING or READY.` },
                { status: 400 }
            )
        }

        if (order.deliveryPartnerId) {
            return NextResponse.json(
                { error: "Order already has an assigned driver" },
                { status: 400 }
            )
        }

        // Get driver and verify it exists, is verified, and is available
        const driver = await prisma.deliveryPartner.findUnique({
            where: { id: driverId }
        })

        if (!driver) {
            return NextResponse.json({ error: "Driver not found" }, { status: 404 })
        }

        if (!driver.isVerified) {
            return NextResponse.json(
                { error: "Driver is not verified" },
                { status: 400 }
            )
        }

        if (driver.status !== "AVAILABLE") {
            return NextResponse.json(
                { error: `Driver is not available. Current status: ${driver.status}` },
                { status: 400 }
            )
        }

        // Generate secure codes
        const pickupCode = Math.floor(1000 + Math.random() * 9000).toString()
        const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString()

        // Calculate delivery distance (driver → restaurant → customer)
        let deliveryDistance = 0
        if (
            driver.currentLat &&
            driver.currentLng &&
            order.restaurant.latitude &&
            order.restaurant.longitude &&
            order.deliveryLat &&
            order.deliveryLng
        ) {
            const toRestaurant = calculateDistance(
                driver.currentLat,
                driver.currentLng,
                order.restaurant.latitude,
                order.restaurant.longitude
            )
            const toCustomer = calculateDistance(
                order.restaurant.latitude,
                order.restaurant.longitude,
                order.deliveryLat,
                order.deliveryLng
            )
            deliveryDistance = toRestaurant + toCustomer
        }

        // Calculate driver earnings
        const driverEarnings = calculateOrderEarnings({
            deliveryFee: order.deliveryFee,
            isPriority: order.isPriority
        })

        // Update order: assign driver and set status to ACCEPTED
        const updatedOrder = await prisma.order.update({
            where: { id: orderId },
            data: {
                deliveryPartnerId: driver.id,
                status: "ACCEPTED",
                pickupCode,
                deliveryPin,
                deliveryDistance,
                driverEarnings,
                pickupTime: new Date()
            }
        })

        // Update driver status to BUSY
        await prisma.deliveryPartner.update({
            where: { id: driver.id },
            data: { status: "BUSY" }
        })

        // Create notifications
        // Notification for customer
        await prisma.notification.create({
            data: {
                userId: order.userId,
                orderId: order.id,
                type: "ORDER_ACCEPTED",
                title: "Driver Assigned! 🛵",
                message: `A delivery partner has been assigned to your order. They will pick up your order soon.`
            }
        })

        // Notification for driver (if driver has user account)
        // Note: Drivers might not have user accounts, so this may fail silently
        try {
            await prisma.notification.create({
                data: {
                    userId: driver.id,
                    orderId: order.id,
                    type: "ORDER_ASSIGNED",
                    title: "New Order Assigned! 📦",
                    message: `You have been assigned order #${order.id.slice(-6).toUpperCase()} from ${order.restaurant.name}. Pickup code: ${pickupCode}`
                }
            })
        } catch (notifError) {
            // Driver notification failed (likely driver doesn't have user account)
            // This is not critical - driver will see the order in their portal
            console.log(`[DRIVER ASSIGNMENT] Could not create notification for driver ${driver.id}:`, notifError)
        }

        const adminIdentifier = isPlatformAdmin ? "Platform Admin" : restaurantAdmin?.restaurantId || "Unknown"
        console.log(`[DRIVER ASSIGNMENT] Order ${orderId} assigned to driver ${driverId} by ${adminIdentifier}`)

        return NextResponse.json({
            success: true,
            order: updatedOrder,
            driver: {
                id: driver.id,
                name: driver.name,
                phone: driver.phone
            }
        })

    } catch (error: any) {
        console.error("Error assigning driver:", error)
        return NextResponse.json(
            { error: error.message || "Failed to assign driver" },
            { status: 500 }
        )
    }
}
