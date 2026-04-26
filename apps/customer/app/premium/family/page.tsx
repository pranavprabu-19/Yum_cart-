import { FamilyDashboard } from "@/components/premium/family-dashboard"
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export const metadata = {
    title: "Family Plan | YumCart Premium",
    description: "Manage your family plan and members"
}

export default async function FamilyPage() {
    const session = await auth()
    
    if (!session?.user) {
        redirect("/login?callbackUrl=/premium/family")
    }

    return <FamilyDashboard />
}
