"use server"

import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"

export async function subscribeToPremium(plan: "MONTHLY" | "YEARLY") {
    const session = await auth()
    if (!session?.user?.email) {
        redirect("/login")
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) {
        throw new Error("User not found")
    }

    // Calculate end date
    const startDate = new Date()
    const endDate = new Date()
    if (plan === "MONTHLY") {
        endDate.setMonth(endDate.getMonth() + 1)
    } else {
        endDate.setFullYear(endDate.getFullYear() + 1)
    }

    // Check if user already has an active subscription
    const existingSubscription = await prisma.premiumSubscription.findUnique({
        where: { userId: user.id }
    })

    if (existingSubscription && existingSubscription.status === "ACTIVE") {
        // Extend existing subscription
        const currentEndDate = new Date(existingSubscription.endDate)
        const newEndDate = new Date(currentEndDate)
        if (plan === "MONTHLY") {
            newEndDate.setMonth(newEndDate.getMonth() + 1)
        } else {
            newEndDate.setFullYear(newEndDate.getFullYear() + 1)
        }

        await prisma.premiumSubscription.update({
            where: { userId: user.id },
            data: {
                plan,
                endDate: newEndDate,
                status: "ACTIVE",
                autoRenew: true
            }
        })
    } else {
        // Create new subscription
        await prisma.premiumSubscription.upsert({
            where: { userId: user.id },
            create: {
                userId: user.id,
                plan,
                status: "ACTIVE",
                startDate,
                endDate,
                autoRenew: true
            },
            update: {
                plan,
                status: "ACTIVE",
                startDate,
                endDate,
                autoRenew: true
            }
        })
    }

    // Award loyalty points for subscription
    await prisma.user.update({
        where: { id: user.id },
        data: {
            loyaltyPoints: {
                increment: plan === "YEARLY" ? 1000 : 100
            }
        }
    })

    return { success: true }
}

export async function cancelPremiumSubscription() {
    const session = await auth()
    if (!session?.user?.email) {
        redirect("/login")
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { premiumSubscription: true }
    })

    if (!user || !user.premiumSubscription) {
        throw new Error("No active subscription found")
    }

    await prisma.premiumSubscription.update({
        where: { userId: user.id },
        data: {
            autoRenew: false,
            status: "CANCELLED"
        }
    })

    return { success: true }
}

export async function checkPremiumStatus() {
    const session = await auth()
    if (!session?.user?.email) {
        return { isPremium: false }
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { premiumSubscription: true }
    })

    if (!user || !user.premiumSubscription) {
        return { isPremium: false }
    }

    const isPremium = user.premiumSubscription.status === "ACTIVE" &&
                     new Date(user.premiumSubscription.endDate) > new Date()

    // Auto-expire if past end date
    if (!isPremium && user.premiumSubscription.status === "ACTIVE") {
        await prisma.premiumSubscription.update({
            where: { userId: user.id },
            data: { status: "EXPIRED" }
        })
    }

    return { 
        isPremium,
        plan: user.premiumSubscription.plan,
        endDate: user.premiumSubscription.endDate
    }
}