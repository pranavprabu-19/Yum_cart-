"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

export async function toggleFavorite(restaurantId: string) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return { error: "You must be logged in to add favorites" }
    }

    if (!prisma || !('favorite' in prisma)) {
      return { error: "Favorites feature not available. Please run database migration." }
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) return { error: "User not found" }

    const existing = await (prisma as any).favorite.findUnique({
      where: {
        userId_restaurantId: {
          userId: user.id,
          restaurantId
        }
      }
    })

    if (existing) {
      await (prisma as any).favorite.delete({
        where: {
          userId_restaurantId: {
            userId: user.id,
            restaurantId
          }
        }
      })
      return { success: true, isFavorite: false }
    } else {
      await (prisma as any).favorite.create({
        data: {
          userId: user.id,
          restaurantId
        }
      })
      return { success: true, isFavorite: true }
    }
  } catch (error) {
    console.error("Error toggling favorite:", error)
    return { error: "Failed to update favorite" }
  }
}

export async function getFavorites() {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return { favorites: [] }
    }

    if (!prisma || !('favorite' in prisma)) {
      return { favorites: [] }
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        favorites: {
          include: {
            restaurant: {
              include: {
                menu: true
              }
            }
          }
        }
      }
    })

    if (!user) return { favorites: [] }

    return {
      favorites: user.favorites?.map(f => f.restaurant) || []
    }
  } catch (error) {
    console.error("Error getting favorites:", error)
    return { favorites: [] }
  }
}

export async function isFavorite(restaurantId: string) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return false
    }

    if (!prisma) {
      console.error("Prisma client not available")
      return false
    }

    // Check if favorite model exists (migration might not be applied)
    if (!('favorite' in prisma)) {
      return false
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) return false

    const favorite = await (prisma as any).favorite.findUnique({
      where: {
        userId_restaurantId: {
          userId: user.id,
          restaurantId
        }
      }
    })

    return !!favorite
  } catch (error) {
    console.error("Error checking favorite:", error)
    return false
  }
}
