import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { FamilyDashboard } from "@/components/premium/family-dashboard"

export default async function FamilyPage() {
    const session = await auth()
    
    if (!session?.user?.id) {
        redirect("/login?redirect=/profile/family")
    }

    // Check if user has yearly premium subscription
    const subscription = await prisma.premiumSubscription.findUnique({
        where: { 
            userId: session.user.id,
            status: "ACTIVE"
        }
    })

    const isPremiumYearly = subscription?.plan === "YEARLY"

    return (
        <div className="min-h-screen bg-gray-950">
            <FamilyDashboard isPremiumYearly={isPremiumYearly} />
        </div>
    )
}
