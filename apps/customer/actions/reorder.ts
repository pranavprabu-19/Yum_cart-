"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import { syncCartToDB } from "./cart"

export async function getLastOrder() {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const lastOrder = await prisma.order.findFirst({
    where: {
      userId: user.id,
      status: "DELIVERED"
    },
    include: {
      items: {
        include: {
          menuItem: true
        }
      },
      restaurant: true
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  return { order: lastOrder }
}

export async function getOrderItems(orderId: string) {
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
      items: {
        include: {
          menuItem: true
        }
      },
      restaurant: true
    }
  })

  if (!order) return { error: "Order not found" }
  if (order.userId !== user.id) {
    return { error: "Unauthorized" }
  }

  return { order }
}

export async function reorderItems(orderId: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const result = await getOrderItems(orderId)
  if (result.error || !result.order) {
    return { error: result.error || "Order not found" }
  }

  const order = result.order

  // Convert order items to cart items format
  const cartItems = order.items.map(item => ({
    id: item.menuItem.id,
    name: item.menuItem.name,
    price: item.price,
    image: item.menuItem.image,
    quantity: item.quantity,
    restaurantId: order.restaurantId,
    restaurantName: order.restaurant.name
  }))

  // Sync to database cart
  await syncCartToDB(cartItems)

  return { success: true, items: cartItems }
}
