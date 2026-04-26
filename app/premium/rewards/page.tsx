import { RewardsMarketplace } from "@/components/premium/rewards-marketplace"
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export const metadata = {
    title: "Rewards Marketplace | YumCart Premium",
    description: "Redeem your loyalty points for exclusive rewards"
}

export default async function RewardsPage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/login?callbackUrl=/premium/rewards")
    }

    return <RewardsMarketplace />
}
