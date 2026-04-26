"use server"

import prisma from "@/lib/prisma-fresh"
import { auth } from "@/auth"
import { getUserPremiumStatus, calculateLoyaltyPoints } from "@/lib/premium"

export async function createOrderV2(data: {
    restaurantId: string
    total: number
    items: { menuItemId: string; quantity: number; price: number }[]
    address: string
    paymentMethod?: string
    isPriority?: boolean
    deliveryFee?: number
    discount?: number
}) {
    console.log("createOrderV2 matched");
    const session = await auth()

    if (!session?.user?.email) {
        return { error: "You must be logged in to place an order" }
    }

    // Force fetch user with scalar selection to ensure we get new fields if possible?
    // Note: findUnique usually fetches all top level scalars. 
    // If runtime client is old, it simply won't return lat/lng.
    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) return { error: "User not found" }

    // Get premium status
    const premiumStatus = await getUserPremiumStatus(user.id)

    // Geocode the address to get real coordinates
    let deliveryLat = (user as any).latitude;
    let deliveryLng = (user as any).longitude;

    if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && data.address) {
        try {
            const encodedAddress = encodeURIComponent(data.address);
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
            );
            const json = await response.json();
            if (json.status === "OK" && json.results[0]?.geometry?.location) {
                const location = json.results[0].geometry.location;
                deliveryLat = location.lat;
                deliveryLng = location.lng;
                console.log("Geocoded Address:", location);
            } else {
                console.warn("Geocoding failed:", json.status);
            }
        } catch (error) {
            console.error("Geocoding Error:", error);
        }
    }

    if (data.paymentMethod === "WALLET") {
        if ((user.walletBalance || 0) < data.total) {
            return { error: "Insufficient wallet balance" }
        }

        await prisma.user.update({
            where: { id: user.id },
            data: { walletBalance: { decrement: data.total } }
        })
    }

    try {
        // Calculate tax
        const taxRate = 0.18
        const cgst = data.total * 0.09
        const sgst = data.total * 0.09
        const tax = data.total * taxRate
        const deliveryFee = data.deliveryFee || 0
        const discount = data.discount || 0
        
        const order = await prisma.order.create({
            data: {
                userId: user.id,
                restaurantId: data.restaurantId,
                total: data.total,
                tax: tax,
                cgst: cgst,
                sgst: sgst,
                deliveryFee: deliveryFee,
                discount: discount,
                isPriority: data.isPriority || (premiumStatus.isPremium && premiumStatus.hasPriorityDelivery && data.isPriority !== false),
                status: "PREPARING",
                deliveryAddress: data.address,
                deliveryLat: deliveryLat,
                deliveryLng: deliveryLng,
                items: {
                    create: data.items.map(item => ({
                        menuItemId: item.menuItemId,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            }
        })

        // Award loyalty points
        const loyaltyPointsEarned = calculateLoyaltyPoints(data.total, premiumStatus.loyaltyPointsMultiplier)
        if (loyaltyPointsEarned > 0) {
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    loyaltyPoints: {
                        increment: loyaltyPointsEarned
                    }
                }
            })
        }

        // Send Email Confirmation
        const { sendOrderConfirmation } = await import("@/lib/email")
        // Don't await strictly if we don't want to block UI, but good for now to ensure it runs
        await sendOrderConfirmation(user.email!, order.id, data.total)

        return { success: true, orderId: order.id, loyaltyPointsEarned }
    } catch (e) {
        console.error("CREATE ORDER ERROR:", e)
        return { error: "Internal Database Error: " + (e as Error).message }
    }
}
