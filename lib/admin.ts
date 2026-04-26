import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"

export interface AdminUser {
    id: string
    name: string | null
    email: string
    role: string
}

/**
 * Check if the current user is an admin
 * Redirects to appropriate page if not authenticated or not admin
 */
export async function requireAdmin(): Promise<AdminUser> {
    const session = await auth()
    
    if (!session?.user?.id) {
        redirect("/admin/login")
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { 
            id: true,
            name: true, 
            email: true,
            role: true 
        }
    })

    if (!user || user.role !== "ADMIN") {
        redirect("/admin/access-denied")
    }

    // Log admin access
    console.log(`[ADMIN] ${user.email} - access granted`)

    return user
}

/**
 * Check if a user is an admin (non-redirecting version)
 */
export async function isAdmin(userId: string): Promise<boolean> {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true }
        })
        return user?.role === "ADMIN"
    } catch {
        return false
    }
}

/**
 * Get admin user by email
 */
export async function getAdminByEmail(email: string): Promise<AdminUser | null> {
    try {
        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                email: true,
                role: true
            }
        })
        
        if (user?.role === "ADMIN") {
            return user
        }
        return null
    } catch {
        return null
    }
}
