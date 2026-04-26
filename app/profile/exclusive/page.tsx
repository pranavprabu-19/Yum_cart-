import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ExclusiveRestaurants } from "@/components/premium/exclusive-restaurants"

export default async function ExclusiveRestaurantsPage() {
    const session = await auth()
    
    if (!session?.user?.id) {
        redirect("/login?redirect=/profile/exclusive")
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
            <ExclusiveRestaurants isPremium={isPremium} />
        </div>
    )
}
