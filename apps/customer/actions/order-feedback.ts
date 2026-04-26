"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

export async function submitFeedback(orderId: string, data: {
  deliveryRating?: number
  restaurantRating?: number
  foodRating?: number
  comment?: string
}) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const order = await prisma.order.findUnique({
    where: { id: orderId }
  })

  if (!order) return { error: "Order not found" }
  if (order.userId !== user.id) {
    return { error: "Unauthorized" }
  }

  if (order.status !== "DELIVERED") {
    return { error: "Feedback can only be submitted for delivered orders" }
  }

  try {
    const feedback = await prisma.orderFeedback.upsert({
      where: { orderId },
      update: {
        deliveryRating: data.deliveryRating,
        restaurantRating: data.restaurantRating,
        foodRating: data.foodRating,
        comment: data.comment
      },
      create: {
        orderId,
        deliveryRating: data.deliveryRating,
        restaurantRating: data.restaurantRating,
        foodRating: data.foodRating,
        comment: data.comment
      }
    })

    return { success: true, feedback }
  } catch (error) {
    console.error("Error submitting feedback:", error)
    return { error: "Failed to submit feedback" }
  }
}

export async function getOrderFeedback(orderId: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const order = await prisma.order.findUnique({
    where: { id: orderId }
  })

  if (!order) return { error: "Order not found" }
  if (order.userId !== user.id) {
    return { error: "Unauthorized" }
  }

  const feedback = await prisma.orderFeedback.findUnique({
    where: { orderId }
  })

  return { feedback }
}

export async function updateFeedback(orderId: string, data: {
  deliveryRating?: number
  restaurantRating?: number
  foodRating?: number
  comment?: string
}) {
  return submitFeedback(orderId, data)
}
