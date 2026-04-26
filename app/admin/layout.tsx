import { Metadata } from "next"

export const metadata: Metadata = {
    title: {
        template: "%s | YumCart Admin",
        default: "Admin Dashboard | YumCart"
    },
    description: "YumCart Administration Portal",
    robots: {
        index: false,
        follow: false
    }
}

export default function AdminLayout({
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
