import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { AnalyticsDashboard } from "../../../components/premium/analytics-dashboard"

export default async function AnalyticsPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect("/login?redirect=/profile/analytics")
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
            <AnalyticsDashboard />
        </div>
    )
}
