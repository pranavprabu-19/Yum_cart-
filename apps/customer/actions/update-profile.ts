"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { revalidatePath } from "next/cache"

export async function updateProfile(data: { name?: string, address?: string, phone?: string }) {
    const session = await auth()

    if (!session?.user?.email) {
        return { error: "Not authenticated" }
    }

    try {
        await prisma.user.update({
            where: { email: session.user.email },
            data: {
                ...data
            }
        })
        revalidatePath("/profile")
        return { success: true }
    } catch (error) {
        return { error: "Failed to update profile" }
    }
}
