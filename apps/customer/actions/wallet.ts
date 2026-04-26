"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { revalidatePath } from "next/cache"

export async function addMoneyToWallet(amount: number) {
    const session = await auth()

    if (!session?.user?.email) {
        return { error: "Not authenticated" }
    }

    if (amount <= 0) {
        return { error: "Amount must be greater than 0" }
    }

    try {
        await prisma.user.update({
            where: { email: session.user.email },
            data: {
                walletBalance: {
                    increment: amount
                }
            }
        })
        revalidatePath("/profile/wallet")
        revalidatePath("/profile") // Update sidebar stats if any
        return { success: true }
    } catch (error) {
        return { error: "Failed to add money" }
    }
}
