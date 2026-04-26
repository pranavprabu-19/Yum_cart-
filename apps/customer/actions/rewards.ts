"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { revalidatePath } from "next/cache"
import { nanoid } from "nanoid"

// Get all available rewards
export async function getRewards(category?: string) {
    try {
        const session = await auth()
        const isPremium = session?.user?.id ? await checkPremiumStatus(session.user.id) : false

        const where: any = {
            isActive: true,
            OR: [
                { stock: null },
                { stock: { gt: 0 } }
            ]
        }

        if (category && category !== "ALL") {
            where.category = category
        }

        // If not premium, exclude premium-only rewards
        if (!isPremium) {
            where.isPremiumOnly = false
        }

        const rewards = await prisma.loyaltyReward.findMany({
            where,
            orderBy: [
                { isPremiumOnly: "desc" },
                { pointsCost: "asc" }
            ]
        })

        return { rewards, isPremium }
    } catch (error) {
        console.error("Error fetching rewards:", error)
        return { rewards: [], isPremium: false }
    }
}

// Get user's points balance and history
export async function getUserPoints() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { balance: 0, history: [], error: "Not authenticated" }
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { loyaltyPoints: true }
        })

        // Get recent transactions
        const history = await prisma.pointsTransaction.findMany({
            where: { userId: session.user.id },
            orderBy: { createdAt: "desc" },
            take: 20
        })

        return {
            balance: user?.loyaltyPoints || 0,
            history
        }
    } catch (error) {
        console.error("Error fetching user points:", error)
        return { balance: 0, history: [], error: "Failed to fetch points" }
    }
}

// Redeem a reward
export async function redeemReward(rewardId: string) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { loyaltyPoints: true }
        })

        if (!user) {
            return { error: "User not found" }
        }

        const reward = await prisma.loyaltyReward.findUnique({
            where: { id: rewardId }
        })

        if (!reward) {
            return { error: "Reward not found" }
        }

        if (!reward.isActive) {
            return { error: "This reward is no longer available" }
        }

        if (reward.stock !== null && reward.stock <= 0) {
            return { error: "This reward is out of stock" }
        }

        if (user.loyaltyPoints < reward.pointsCost) {
            return { error: `Insufficient points. You need ${reward.pointsCost - user.loyaltyPoints} more points.` }
        }

        if (reward.isPremiumOnly) {
            const isPremium = await checkPremiumStatus(session.user.id)
            if (!isPremium) {
                return { error: "This reward is only available for Premium members" }
            }
        }

        // Generate unique redemption code
        const code = `YUM-${nanoid(8).toUpperCase()}`
        const expiresAt = new Date()
        expiresAt.setDate(expiresAt.getDate() + reward.validDays)

        // Transaction to handle points deduction and redemption creation
        const [redemption] = await prisma.$transaction([
            prisma.rewardRedemption.create({
                data: {
                    userId: session.user.id,
                    rewardId: reward.id,
                    pointsSpent: reward.pointsCost,
                    code,
                    expiresAt
                }
            }),
            prisma.user.update({
                where: { id: session.user.id },
                data: {
                    loyaltyPoints: {
                        decrement: reward.pointsCost
                    }
                }
            }),
            prisma.pointsTransaction.create({
                data: {
                    userId: session.user.id,
                    amount: -reward.pointsCost,
                    type: "REDEEMED",
                    description: `Redeemed: ${reward.name}`,
                    balanceAfter: user.loyaltyPoints - reward.pointsCost
                }
            }),
            // Decrement stock if limited
            ...(reward.stock !== null ? [
                prisma.loyaltyReward.update({
                    where: { id: reward.id },
                    data: { stock: { decrement: 1 } }
                })
            ] : [])
        ])

        revalidatePath("/premium/rewards")
        return {
            success: true,
            redemption: {
                code,
                expiresAt,
                reward: {
                    name: reward.name,
                    rewardType: reward.rewardType,
                    rewardValue: reward.rewardValue
                }
            }
        }
    } catch (error) {
        console.error("Error redeeming reward:", error)
        return { error: "Failed to redeem reward" }
    }
}

// Get user's redemption history
export async function getRedemptionHistory() {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { redemptions: [] }
        }

        const redemptions = await prisma.rewardRedemption.findMany({
            where: { userId: session.user.id },
            include: { reward: true },
            orderBy: { createdAt: "desc" }
        })

        return { redemptions }
    } catch (error) {
        console.error("Error fetching redemption history:", error)
        return { redemptions: [] }
    }
}

// Use a redemption code on an order
export async function useRedemptionCode(code: string, orderId: string) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return { error: "Not authenticated" }
        }

        const redemption = await prisma.rewardRedemption.findUnique({
            where: { code },
            include: { reward: true }
        })

        if (!redemption) {
            return { error: "Invalid redemption code" }
        }

        if (redemption.userId !== session.user.id) {
            return { error: "This code doesn't belong to you" }
        }

        if (redemption.status !== "ACTIVE") {
            return { error: `This code has already been ${redemption.status.toLowerCase()}` }
        }

        if (new Date() > redemption.expiresAt) {
            await prisma.rewardRedemption.update({
                where: { id: redemption.id },
                data: { status: "EXPIRED" }
            })
            return { error: "This code has expired" }
        }

        // Mark as used
        await prisma.rewardRedemption.update({
            where: { id: redemption.id },
            data: {
                status: "USED",
                usedAt: new Date(),
                orderId
            }
        })

        return {
            success: true,
            reward: redemption.reward
        }
    } catch (error) {
        console.error("Error using redemption code:", error)
        return { error: "Failed to apply code" }
    }
}

// Add points for an order (called after order completion)
export async function addPointsForOrder(userId: string, orderTotal: Float32Array, isPremium: boolean) {
    try {
        const pointsMultiplier = isPremium ? 3 : 1 // Premium gets 3x points
        const pointsEarned = Math.floor(Number(orderTotal) * pointsMultiplier)

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { loyaltyPoints: true }
        })

        if (!user) return { error: "User not found" }

        await prisma.$transaction([
            prisma.user.update({
                where: { id: userId },
                data: {
                    loyaltyPoints: {
                        increment: pointsEarned
                    }
                }
            }),
            prisma.pointsTransaction.create({
                data: {
                    userId,
                    amount: pointsEarned,
                    type: "EARNED_ORDER",
                    description: `Points earned from order`,
                    balanceAfter: user.loyaltyPoints + pointsEarned
                }
            })
        ])

        return { pointsEarned }
    } catch (error) {
        console.error("Error adding points:", error)
        return { error: "Failed to add points" }
    }
}

// Helper function to check premium status
async function checkPremiumStatus(userId: string): Promise<boolean> {
    try {
        const subscription = await prisma.premiumSubscription.findUnique({
            where: { userId }
        })
        return subscription?.status === "ACTIVE" && new Date() < subscription.endDate
    } catch {
        return false
    }
}

// Get reward categories with counts
export async function getRewardCategories() {
    try {
        const categories = await prisma.loyaltyReward.groupBy({
            by: ["category"],
            where: { isActive: true },
            _count: { id: true }
        })

        return categories.map(c => ({
            name: c.category,
            count: c._count.id
        }))
    } catch (error) {
        console.error("Error fetching categories:", error)
        return []
    }
}
