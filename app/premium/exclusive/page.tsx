import { ExclusiveRestaurants } from "@/components/premium/exclusive-restaurants"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"

export const metadata = {
    title: "Exclusive Restaurants | YumCart Premium",
    description: "Premium restaurants exclusively for members"
}

export default async function ExclusivePage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/login?callbackUrl=/premium/exclusive")
    }

    // Check if user is premium
    const subscription = await prisma.premiumSubscription.findUnique({
        where: { userId: session.user.id }
    })
    
    const isPremium = subscription?.status === "ACTIVE" && new Date() < subscription.endDate

    // Get premium restaurants
    const restaurants = await prisma.restaurant.findMany({
        where: { isPremiumPartner: true },
        orderBy: { rating: "desc" }
    })

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900 p-6">
            <div className="max-w-6xl mx-auto">
                <ExclusiveRestaurants 
                    restaurants={restaurants} 
                    isPremium={isPremium} 
                />
            </div>
        </div>
    )
}
