"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { revalidatePath } from "next/cache"
import { updateProfile } from "./update-profile"

export async function addAddress(data: { label: string, address: string, setAsDefault?: boolean }) {
    const session = await auth()

    if (!session?.user?.email) {
        return { error: "Not authenticated" }
    }

    try {
        const user = await prisma.user.findUnique({ where: { email: session.user.email } })
        if (!user) return { error: "User not found" }

        await prisma.savedAddress.create({
            data: {
                userId: user.id,
                label: data.label,
                address: data.address
            }
        })

        if (data.setAsDefault) {
            await prisma.user.update({
                where: { id: user.id },
                data: { address: data.address }
            })
        }

        revalidatePath("/profile/address")
        return { success: true }
    } catch (error) {
        return { error: "Failed to add address" }
    }
}

export async function deleteAddress(addressId: string) {
    const session = await auth()
    if (!session?.user?.email) return { error: "Not authenticated" }

    try {
        await prisma.savedAddress.delete({
            where: { id: addressId }
        })
        revalidatePath("/profile/address")
        return { success: true }
    } catch (error) {
        return { error: "Failed to delete address" }
    }
}

export async function setDefaultAddress(address: string) {
    return await updateProfile({ address })
}
