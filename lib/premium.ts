import prisma from "@/lib/prisma"

export async function getUserPremiumStatus(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { premiumSubscription: true }
    })

    if (!user || !user.premiumSubscription) {
        return {
            isPremium: false,
            hasFreeDelivery: false,
            hasPriorityDelivery: false,
            loyaltyPointsMultiplier: 1
        }
    }

    const isPremium = user.premiumSubscription.status === "ACTIVE" &&
                     new Date(user.premiumSubscription.endDate) > new Date()

    if (!isPremium) {
        return {
            isPremium: false,
            hasFreeDelivery: false,
            hasPriorityDelivery: false,
            loyaltyPointsMultiplier: 1
        }
    }

    return {
        isPremium: true,
        hasFreeDelivery: true, // Premium users get free delivery on orders above ₹100
        hasPriorityDelivery: true,
        loyaltyPointsMultiplier: user.premiumSubscription.plan === "YEARLY" ? 3 : 2,
        plan: user.premiumSubscription.plan
    }
}

export function calculateDeliveryFee(orderTotal: number, isPremium: boolean, hasFreeDelivery: boolean): number {
    if (isPremium && hasFreeDelivery && orderTotal >= 100) {
        return 0
    }
    
    // Standard delivery fee structure
    if (orderTotal >= 500) {
        return 0 // Free delivery for large orders
    } else if (orderTotal >= 300) {
        return 20
    } else if (orderTotal >= 100) {
        return 40
    } else {
        return 60
    }
}

export function calculateLoyaltyPoints(orderTotal: number, multiplier: number = 1): number {
    // 1 point per ₹10 spent, multiplied by premium multiplier
    return Math.floor((orderTotal / 10) * multiplier)
}