"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"
import type { OrderFilters } from "@/components/orders/order-history-filters"

export async function getUserOrders(filters?: OrderFilters, page: number = 0, limit: number = 10) {
  const session = await auth()
  if (!session?.user?.email) {
    return { orders: [], total: 0, hasMore: false }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { orders: [], total: 0, hasMore: false }

  const where: any = {
    userId: user.id
  }

  // Apply filters
  if (filters) {
    if (filters.status) {
      where.status = filters.status
    }

    if (filters.restaurantName) {
      where.restaurant = {
        name: {
          contains: filters.restaurantName
        }
      }
    }

    if (filters.searchQuery) {
      where.OR = [
        { id: { contains: filters.searchQuery } },
        {
          restaurant: {
            name: {
              contains: filters.searchQuery
            }
          }
        },
        {
          items: {
            some: {
              menuItem: {
                name: {
                  contains: filters.searchQuery
                }
              }
            }
          }
        }
      ]
    }

    // Date range filter
    if (filters.dateRange && filters.dateRange !== "all") {
      const now = new Date()
      let startDate: Date = new Date(0) // Default initialization

      switch (filters.dateRange) {
        case "today":
          startDate = new Date(now.setHours(0, 0, 0, 0))
          break
        case "week":
          startDate = new Date(now.setDate(now.getDate() - 7))
          break
        case "month":
          startDate = new Date(now.setMonth(now.getMonth() - 1))
          break
        case "custom":
          if (filters.startDate) {
            startDate = new Date(filters.startDate)
            // If custom, we apply the filter immediately here or set the shared startDate
          }
          break
      }

      if (filters.dateRange === "custom") {
        if (filters.startDate) {
          where.createdAt = { gte: startDate }
          if (filters.endDate) {
            const endDate = new Date(filters.endDate)
            endDate.setHours(23, 59, 59, 999)
            where.createdAt = { ...where.createdAt, lte: endDate }
          }
        }
      } else {
        // For standard ranges (today, week, month)
        where.createdAt = { gte: startDate }
      }
    }
  }

  // Determine sort order
  let orderBy: any = { createdAt: "desc" }
  if (filters?.sortBy) {
    switch (filters.sortBy) {
      case "date-asc":
        orderBy = { createdAt: "asc" }
        break
      case "date-desc":
        orderBy = { createdAt: "desc" }
        break
      case "amount-asc":
        orderBy = { total: "asc" }
        break
      case "amount-desc":
        orderBy = { total: "desc" }
        break
      case "status":
        orderBy = { status: "asc" }
        break
    }
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        restaurant: true,
        items: {
          include: {
            menuItem: true
          }
        }
      },
      orderBy,
      take: limit,
      skip: page * limit
    }),
    prisma.order.count({ where })
  ])

  return {
    orders,
    total,
    hasMore: (page + 1) * limit < total
  }
}

export async function getOrderById(orderId: string) {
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
      restaurant: true,
      items: {
        include: {
          menuItem: true
        }
      },
      deliveryPartner: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true
        }
      }
    }
  })

  if (!order) return { error: "Order not found" }
  if (order.userId !== user.id && user.role !== "ADMIN") {
    return { error: "Unauthorized" }
  }

  return { order }
}
