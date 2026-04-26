import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import CheckoutClient from "@/components/checkout-client"
import { redirect } from "next/navigation"
import { getUserPremiumStatus } from "@/lib/premium"

export default async function CheckoutPage() {
    const session = await auth()

    if (!session?.user?.email) {
        redirect("/login")
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email }
    })

    if (!user) {
        redirect("/login")
    }

    const premiumStatus = await getUserPremiumStatus(user.id)

    return <CheckoutClient
        initialAddress={user?.address}
        userLat={(user as any)?.latitude}
        userLng={(user as any)?.longitude}
        isPremium={premiumStatus.isPremium}
        hasFreeDelivery={premiumStatus.hasFreeDelivery}
        hasPriorityDelivery={premiumStatus.hasPriorityDelivery}
        loyaltyPointsMultiplier={premiumStatus.loyaltyPointsMultiplier}
    />
}
