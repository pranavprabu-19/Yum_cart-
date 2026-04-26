import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { RewardsMarketplace } from "@/components/premium/rewards-marketplace"

export default async function RewardsPage() {
    const session = await auth()
    
    if (!session?.user?.id) {
        redirect("/login?redirect=/profile/rewards")
    }

    // Check if user has premium subscription
    const subscription = await prisma.premiumSubscription.findUnique({
        where: { 
            userId: session.user.id,
            status: "ACTIVE"
        }
    })

    const isPremium = !!subscription

    return (
        <div className="min-h-screen bg-gray-950">
            <RewardsMarketplace isPremium={isPremium} />
        </div>
    )
}
