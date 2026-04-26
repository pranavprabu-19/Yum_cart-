import { auth } from "@/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { PremiumHub } from "@/components/premium/premium-hub"
import { UpgradePage } from "@/components/premium/upgrade-page"

export const metadata = {
    title: "Premium | YumCart",
    description: "YumCart Premium - Exclusive benefits and rewards"
}

export default async function PremiumPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/login?callbackUrl=/premium")
    }

    // Check premium status
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: {
            premiumSubscription: true,
            familyPlan: {
                include: { members: true }
            }
        }
    })

    const subscription = user?.premiumSubscription
    const isPremium = subscription?.status === "ACTIVE" && new Date() < subscription.endDate

    // Get premium stats for premium users
    let premiumStats = null
    if (isPremium) {
        const [ordersWithSavings, pointsBalance] = await Promise.all([
            prisma.order.aggregate({
                where: {
                    userId: session.user.id,
                    status: "DELIVERED",
                    createdAt: { gte: subscription?.startDate }
                },
                _sum: {
                    deliveryFee: true,
                    discount: true
                },
                _count: true
            }),
            prisma.user.findUnique({
                where: { id: session.user.id },
                select: { loyaltyPoints: true }
            })
        ])

        premiumStats = {
            totalSavings: (ordersWithSavings._sum.deliveryFee || 0) + (ordersWithSavings._sum.discount || 0),
            freeDeliveries: ordersWithSavings._count,
            pointsBalance: pointsBalance?.loyaltyPoints || 0,
            familyMembers: user?.familyPlan?.members.filter(m => m.status === "ACCEPTED").length || 0,
            subscriptionEnd: subscription?.endDate,
            plan: subscription?.plan
        }
    }

    if (isPremium) {
        return <PremiumHub stats={premiumStats} subscription={subscription} user={user} />
    }

    return <UpgradePage />
}
