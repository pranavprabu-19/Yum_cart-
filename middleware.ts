import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/auth"

// Routes that require admin authentication
const adminRoutes = [
    "/admin",
    "/admin/orders",
    "/admin/restaurants", 
    "/admin/users",
    "/admin/analytics"
]

// Routes that don't require admin auth (within admin section)
const publicAdminRoutes = [
    "/admin/login",
    "/admin/setup",
    "/admin/access-denied"
]

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Check if this is an admin route
    const isAdminRoute = pathname.startsWith("/admin")
    const isPublicAdminRoute = publicAdminRoutes.some(route => pathname === route)

    if (isAdminRoute && !isPublicAdminRoute) {
        // Get the session
        const session = await auth()

        // If not logged in, redirect to admin login
        if (!session?.user) {
            const loginUrl = new URL("/admin/login", request.url)
            loginUrl.searchParams.set("callbackUrl", pathname)
            return NextResponse.redirect(loginUrl)
        }

        // Note: Role check is done in the page components since middleware
        // can't easily access the database. The page will redirect if not admin.
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        // Match all admin routes
        "/admin/:path*"
    ]
}
