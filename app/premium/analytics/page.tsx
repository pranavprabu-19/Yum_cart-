import { AnalyticsDashboard } from "@/components/premium/analytics-dashboard"
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export const metadata = {
    title: "Spending Analytics | YumCart Premium",
    description: "Track your spending trends and savings"
}

export default async function AnalyticsPage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/login?callbackUrl=/premium/analytics")
    }

    return <AnalyticsDashboard />
}
