"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"


export async function getNotifications(limit: number = 20, skip: number = 0) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return { notifications: [], total: 0 }
    }

    if (!prisma || !('notification' in prisma)) {
      return { notifications: [], total: 0 }
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) return { notifications: [], total: 0 }

    const [notifications, total] = await Promise.all([
      (prisma as any).notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip
      }),
      (prisma as any).notification.count({
        where: { userId: user.id }
      })
    ])

    return { notifications: notifications || [], total: total || 0 }
  } catch (error) {
    console.error("Error getting notifications:", error)
    return { notifications: [], total: 0 }
  }
}

export async function getUnreadNotifications() {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return { count: 0 }
    }

    if (!prisma) {
      console.error("Prisma client not available")
      return { count: 0 }
    }

    // Check if notification model exists (migration might not be applied)
    if (!('notification' in prisma)) {
      return { count: 0 }
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) return { count: 0 }

    const count = await (prisma as any).notification.count({
      where: {
        userId: user.id,
        read: false
      }
    })

    return { count: count || 0 }
  } catch (error) {
    console.error("Error getting unread notifications:", error)
    return { count: 0 }
  }
}

export async function markAsRead(notificationId: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const notification = await prisma.notification.findUnique({
    where: { id: notificationId }
  })

  if (!notification || notification.userId !== user.id) {
    return { error: "Notification not found" }
  }

  await prisma.notification.update({
    where: { id: notificationId },
    data: { read: true }
  })

  return { success: true }
}

export async function markAllAsRead() {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  await prisma.notification.updateMany({
    where: {
      userId: user.id,
      read: false
    },
    data: {
      read: true
    }
  })

  return { success: true }
}

export async function createNotification(data: {
  userId: string
  orderId?: string
  type: string
  title: string
  message: string
  link?: string
}) {
  try {
    const notification = await prisma.notification.create({
      data
    })
    return { success: true, notification }
  } catch (error) {
    console.error("Error creating notification:", error)
    return { error: "Failed to create notification" }
  }
}

export async function getOrderNotifications(orderId: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { notifications: [] }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { notifications: [] }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: user.id,
      orderId
    },
    orderBy: { createdAt: "desc" }
  })

  return { notifications }
}
