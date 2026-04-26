"use server"

import prisma from "@/lib/prisma"

interface OrderForRecommendation {
    id: string
    total: number
    deliveryFee: number
    isPriority: boolean
    distance?: number
    toRestaurant?: number
    toCustomer?: number
    restaurant: {
        name: string
        rating: number | null
    }
    user?: {
        name: string | null
    }
}

interface DriverStats {
    avgAcceptanceRate: number
    avgEarningsPerOrder: number
    preferredDistance: number
    peakHourBonus: boolean
}

interface RecommendationResult {
    recommendation: "ACCEPT" | "SKIP" | "NEUTRAL"
    reason: string
    score: number
    factors: {
        earningsScore: number
        distanceScore: number
        priorityBonus: number
        timeOfDayBonus: number
        restaurantRatingBonus: number
    }
}

// Calculate order recommendation based on multiple factors
export async function getOrderRecommendation(
    order: OrderForRecommendation,
    driverId: string,
    currentLocation?: { lat: number; lng: number }
): Promise<RecommendationResult> {
    try {
        // Get driver's historical stats
        const driverStats = await getDriverStats(driverId)
        
        // Calculate earnings per km
        const estimatedEarnings = order.isPriority 
            ? (order.deliveryFee * 0.8) + 25 // Priority bonus
            : order.deliveryFee * 0.8
        
        const distance = order.distance || 
            (order.toRestaurant || 0) + (order.toCustomer || 0) || 
            3 // Default 3km if unknown

        const earningsPerKm = estimatedEarnings / distance

        // Scoring factors (each 0-100)
        const factors = {
            earningsScore: calculateEarningsScore(earningsPerKm, driverStats.avgEarningsPerOrder),
            distanceScore: calculateDistanceScore(distance, driverStats.preferredDistance),
            priorityBonus: order.isPriority ? 20 : 0,
            timeOfDayBonus: calculateTimeBonus(),
            restaurantRatingBonus: calculateRestaurantBonus(order.restaurant.rating)
        }

        // Calculate weighted total score
        const totalScore = (
            factors.earningsScore * 0.35 +
            factors.distanceScore * 0.25 +
            factors.priorityBonus * 0.15 +
            factors.timeOfDayBonus * 0.15 +
            factors.restaurantRatingBonus * 0.10
        )

        // Determine recommendation
        let recommendation: "ACCEPT" | "SKIP" | "NEUTRAL"
        let reason: string

        if (totalScore >= 70) {
            recommendation = "ACCEPT"
            reason = generateAcceptReason(factors, estimatedEarnings, distance)
        } else if (totalScore <= 40) {
            recommendation = "SKIP"
            reason = generateSkipReason(factors, estimatedEarnings, distance)
        } else {
            recommendation = "NEUTRAL"
            reason = "This order is average for your profile. Consider your current location and availability."
        }

        return {
            recommendation,
            reason,
            score: Math.round(totalScore),
            factors
        }
    } catch (error) {
        console.error("Error calculating recommendation:", error)
        return {
            recommendation: "NEUTRAL",
            reason: "Unable to calculate recommendation",
            score: 50,
            factors: {
                earningsScore: 50,
                distanceScore: 50,
                priorityBonus: 0,
                timeOfDayBonus: 0,
                restaurantRatingBonus: 0
            }
        }
    }
}

// Get driver's historical performance stats
async function getDriverStats(driverId: string): Promise<DriverStats> {
    try {
        const driver = await prisma.deliveryPartner.findUnique({
            where: { id: driverId },
            select: {
                totalEarnings: true,
                totalDeliveries: true,
                rating: true
            }
        })

        if (!driver || driver.totalDeliveries === 0) {
            return {
                avgAcceptanceRate: 0.7,
                avgEarningsPerOrder: 50,
                preferredDistance: 4,
                peakHourBonus: false
            }
        }

        // Calculate average earnings per delivery
        const avgEarnings = driver.totalEarnings / driver.totalDeliveries

        return {
            avgAcceptanceRate: 0.75, // Would need order history to calculate
            avgEarningsPerOrder: avgEarnings,
            preferredDistance: 4, // Would need location history
            peakHourBonus: isPeakHour()
        }
    } catch {
        return {
            avgAcceptanceRate: 0.7,
            avgEarningsPerOrder: 50,
            preferredDistance: 4,
            peakHourBonus: false
        }
    }
}

// Scoring functions
function calculateEarningsScore(earningsPerKm: number, avgEarnings: number): number {
    // ₹15-20 per km is good, above ₹20 is excellent
    if (earningsPerKm >= 25) return 100
    if (earningsPerKm >= 20) return 85
    if (earningsPerKm >= 15) return 70
    if (earningsPerKm >= 10) return 50
    return 30
}

function calculateDistanceScore(distance: number, preferredDistance: number): number {
    // Shorter distances are generally better
    if (distance <= 2) return 100
    if (distance <= 4) return 80
    if (distance <= 6) return 60
    if (distance <= 8) return 40
    return 20
}

function calculateTimeBonus(): number {
    const hour = new Date().getHours()
    
    // Peak hours: 12-2 PM (lunch), 7-10 PM (dinner)
    if ((hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 22)) {
        return 20
    }
    
    // Off-peak hours get small bonus (less traffic)
    if (hour >= 10 && hour <= 11 || hour >= 15 && hour <= 17) {
        return 10
    }
    
    return 0
}

function calculateRestaurantBonus(rating: number | null): number {
    if (!rating) return 0
    if (rating >= 4.5) return 15
    if (rating >= 4.0) return 10
    if (rating >= 3.5) return 5
    return 0
}

function isPeakHour(): boolean {
    const hour = new Date().getHours()
    return (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 22)
}

// Generate human-readable reasons
function generateAcceptReason(factors: any, earnings: number, distance: number): string {
    const reasons: string[] = []

    if (factors.earningsScore >= 80) {
        reasons.push(`Great earnings (₹${earnings.toFixed(0)} for ${distance.toFixed(1)}km)`)
    }
    if (factors.distanceScore >= 70) {
        reasons.push("Short route")
    }
    if (factors.priorityBonus > 0) {
        reasons.push("Priority order bonus")
    }
    if (factors.timeOfDayBonus >= 15) {
        reasons.push("Peak hour surge")
    }
    if (factors.restaurantRatingBonus >= 10) {
        reasons.push("High-rated restaurant (quick pickup)")
    }

    if (reasons.length === 0) {
        return "Good overall opportunity based on your profile"
    }

    return reasons.slice(0, 2).join(" • ")
}

function generateSkipReason(factors: any, earnings: number, distance: number): string {
    const reasons: string[] = []

    if (factors.earningsScore <= 40) {
        reasons.push(`Low earnings per km (₹${(earnings / distance).toFixed(0)}/km)`)
    }
    if (factors.distanceScore <= 40) {
        reasons.push(`Long distance (${distance.toFixed(1)}km)`)
    }
    if (factors.restaurantRatingBonus === 0) {
        reasons.push("Unknown restaurant wait time")
    }

    if (reasons.length === 0) {
        return "Better opportunities may be available"
    }

    return reasons.slice(0, 2).join(" • ")
}

// Batch orders recommendation
export async function getBatchRecommendation(
    orders: OrderForRecommendation[],
    driverId: string
): Promise<{
    recommendBatch: boolean
    optimizedOrder: string[]
    totalEarnings: number
    batchBonus: number
    reason: string
}> {
    if (orders.length < 2) {
        return {
            recommendBatch: false,
            optimizedOrder: orders.map(o => o.id),
            totalEarnings: orders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0),
            batchBonus: 0,
            reason: "Single order - no batch available"
        }
    }

    // Simple optimization: sort by distance from each other
    const optimizedOrder = orders
        .sort((a, b) => (a.toRestaurant || 0) - (b.toRestaurant || 0))
        .map(o => o.id)

    const totalEarnings = orders.reduce((sum, o) => sum + (o.deliveryFee * 0.8), 0)
    const batchBonus = orders.length >= 2 ? 30 : 0 // ₹30 bonus for batch
    
    // Calculate total distance for batch vs individual
    const batchDistance = orders.reduce((sum, o) => sum + (o.distance || 3), 0) * 0.7 // 30% savings from batching
    const individualDistance = orders.reduce((sum, o) => sum + (o.distance || 3), 0)
    
    const savingsPercent = Math.round(((individualDistance - batchDistance) / individualDistance) * 100)

    return {
        recommendBatch: orders.length >= 2,
        optimizedOrder,
        totalEarnings: totalEarnings + batchBonus,
        batchBonus,
        reason: `Batch ${orders.length} orders to save ${savingsPercent}% distance and earn ₹${batchBonus} bonus`
    }
}
