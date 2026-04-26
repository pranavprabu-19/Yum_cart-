"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, ClipboardList, FileText, LayoutDashboard, MenuSquare, Receipt, Settings } from "lucide-react"

const adminLinks = [
    { href: "/restaurant-admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/restaurant-admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/restaurant-admin/menu", label: "Menu", icon: MenuSquare },
    { href: "/restaurant-admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/restaurant-admin/reports", label: "Reports", icon: FileText },
    { href: "/restaurant-admin/invoices", label: "Invoices", icon: Receipt },
    { href: "/restaurant-admin/settings", label: "Settings", icon: Settings },
]

export default function RestaurantAdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const shouldHideShell = pathname?.includes("/restaurant-admin/login") || pathname?.includes("/restaurant-admin/onboarding")

    if (shouldHideShell) {
        return <>{children}</>
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-3 shadow-xl backdrop-blur">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                        {adminLinks.map((link) => {
                            const Icon = link.icon
                            const isActive =
                                pathname === link.href ||
                                (link.href !== "/restaurant-admin" && pathname?.startsWith(link.href))

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                                        isActive
                                            ? "bg-orange-500 text-white"
                                            : "bg-white/10 text-gray-200 hover:bg-white/20"
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {link.label}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </div>
            <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">{children}</div>
        </div>
    )
}
