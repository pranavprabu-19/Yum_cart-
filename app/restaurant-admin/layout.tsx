import { Metadata } from "next"

export const metadata: Metadata = {
    title: {
        template: "%s | YumCart Restaurant Partner",
        default: "Restaurant Dashboard | YumCart"
    },
    description: "YumCart Restaurant Partner Portal - Manage your restaurant, orders, and analytics",
    robots: {
        index: false,
        follow: false
    }
}

export default function RestaurantAdminLayout({
    children
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {children}
        </div>
    )
}
