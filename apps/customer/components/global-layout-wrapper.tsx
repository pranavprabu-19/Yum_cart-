"use client"

import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export default function GlobalLayoutWrapper({
    children,
    navbar,
    mobileNav
}: {
    children: React.ReactNode
    navbar: React.ReactNode
    mobileNav: React.ReactNode
}) {
    const pathname = usePathname()

    // Routes that should use the full-screen layout (no navbar/footer)
    const isDriverRoute = pathname?.startsWith("/driver")
    const isAdminRoute = pathname?.startsWith("/admin")
    // Add other standalone routes here if needed
    const isStandalone = isDriverRoute || isAdminRoute

    return (
        <>
            {!isStandalone && navbar}


            <main className={cn(
                "min-h-screen relative z-0",
                // Only add padding for standard routes
                !isStandalone && "pt-16 pb-20 md:pb-0"
            )}>
                {children}
            </main>

            {!isStandalone && mobileNav}
        </>
    )
}
