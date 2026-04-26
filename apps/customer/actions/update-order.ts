"use server"

import prisma from "@yum-cart/database"
import { revalidatePath } from "next/cache"

export async function updateOrderStatus(orderId: string, status: string) {
    const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: { status },
        include: { user: true }
    })

    if (status === "DELIVERED" && updatedOrder.user.email) {
        const { sendDeliveryNotification } = await import("@/lib/email")
        await sendDeliveryNotification(updatedOrder.user.email, orderId)
    }

    revalidatePath("/admin")
    revalidatePath(`/order/${orderId}`)
    revalidatePath("/driver")
}
