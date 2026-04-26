import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { ExclusiveRestaurants } from "../../../components/premium/exclusive-restaurants"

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

    // Fetch premium restaurants
    const restaurants = await prisma.restaurant.findMany({
        where: {
            isPremiumPartner: true,
            status: "ACTIVE"
        },
        orderBy: {
            rating: "desc"
        },
        take: 20
    })

    return (
        <div className="min-h-screen bg-gray-950">
            <ExclusiveRestaurants isPremium={isPremium} restaurants={restaurants} />
        </div>
    )
}
