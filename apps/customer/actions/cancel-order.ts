"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { createNotification } from "./notifications"

export async function cancelOrder(orderId: string, reason: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      restaurant: true
    }
  })

  if (!order) return { error: "Order not found" }
  if (order.userId !== user.id) {
    return { error: "Unauthorized" }
  }

  // Only allow cancellation if order is PENDING or PREPARING
  if (order.status !== "PENDING" && order.status !== "PREPARING") {
    return { error: "Order cannot be cancelled at this stage" }
  }

  try {
    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "CANCELLED",
        cancellationReason: reason
      }
    })

    // Process refund if payment was made
    if (order.total > 0) {
      // Refund logic - for wallet payments, add back to wallet
      // For card/UPI, this would typically be handled by payment gateway
      // For now, we'll add back to wallet if it was a wallet payment
      await prisma.user.update({
        where: { id: user.id },
        data: {
          walletBalance: {
            increment: order.total
          }
        }
      })
    }

    // Create notification
    await createNotification({
      userId: user.id,
      orderId: order.id,
      type: "ORDER_CANCELLED",
      title: "Order Cancelled",
      message: `Your order from ${order.restaurant.name} has been cancelled.`,
      link: `/order/${order.id}`
    })

    return { success: true }
  } catch (error) {
    console.error("Error cancelling order:", error)
    return { error: "Failed to cancel order" }
  }
}

export async function getCancellationReasons() {
  return [
    "Changed my mind",
    "Duplicate order",
    "Wrong address",
    "Found better option",
    "Other"
  ]
}
