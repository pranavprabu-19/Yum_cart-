"use server"

import prisma from "@yum-cart/database"
import { auth } from "@yum-cart/auth"

export async function createReview(data: {
  restaurantId: string
  menuItemId?: string
  rating: number
  comment?: string
  images?: string[]
}) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in to submit a review" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  // Check if user already reviewed this restaurant/item
  const existingReview = await prisma.review.findFirst({
    where: {
      userId: user.id,
      restaurantId: data.restaurantId,
      menuItemId: data.menuItemId || null
    }
  })

  if (existingReview) {
    return { error: "You have already reviewed this item" }
  }

  // Validate rating
  if (data.rating < 1 || data.rating > 5) {
    return { error: "Rating must be between 1 and 5" }
  }

  try {
    const review = await prisma.review.create({
      data: {
        userId: user.id,
        restaurantId: data.restaurantId,
        menuItemId: data.menuItemId,
        rating: data.rating,
        comment: data.comment,
        images: data.images ? JSON.stringify(data.images) : null
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    // Update restaurant rating
    await updateRestaurantRating(data.restaurantId)

    // Update menu item rating if applicable
    if (data.menuItemId) {
      await updateMenuItemRating(data.menuItemId)
    }

    return { success: true, review }
  } catch (error) {
    console.error("Error creating review:", error)
    return { error: "Failed to create review" }
  }
}

export async function getReviews(restaurantId: string, menuItemId?: string, limit: number = 10, skip: number = 0) {
  try {
    const reviews = await prisma.review.findMany({
      where: {
        restaurantId,
        menuItemId: menuItemId || undefined
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit,
      skip
    })

    const total = await prisma.review.count({
      where: {
        restaurantId,
        menuItemId: menuItemId || undefined
      }
    })

    return {
      reviews: reviews.map(r => ({
        ...r,
        images: r.images ? JSON.parse(r.images) : []
      })),
      total,
      hasMore: skip + limit < total
    }
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return { reviews: [], total: 0, hasMore: false }
  }
}

export async function updateReview(reviewId: string, data: {
  rating?: number
  comment?: string
  images?: string[]
}) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in to update a review" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const review = await prisma.review.findUnique({
    where: { id: reviewId }
  })

  if (!review) return { error: "Review not found" }
  if (review.userId !== user.id) {
    return { error: "You can only update your own reviews" }
  }

  try {
    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        rating: data.rating,
        comment: data.comment,
        images: data.images ? JSON.stringify(data.images) : review.images
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    // Update restaurant rating
    await updateRestaurantRating(review.restaurantId)

    // Update menu item rating if applicable
    if (review.menuItemId) {
      await updateMenuItemRating(review.menuItemId)
    }

    return {
      success: true, review: {
        ...updated,
        images: updated.images ? JSON.parse(updated.images) : []
      }
    }
  } catch (error) {
    console.error("Error updating review:", error)
    return { error: "Failed to update review" }
  }
}

export async function deleteReview(reviewId: string) {
  const session = await auth()
  if (!session?.user?.email) {
    return { error: "You must be logged in to delete a review" }
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  })

  if (!user) return { error: "User not found" }

  const review = await prisma.review.findUnique({
    where: { id: reviewId }
  })

  if (!review) return { error: "Review not found" }
  if (review.userId !== user.id) {
    return { error: "You can only delete your own reviews" }
  }

  try {
    await prisma.review.delete({
      where: { id: reviewId }
    })

    // Update restaurant rating
    await updateRestaurantRating(review.restaurantId)

    // Update menu item rating if applicable
    if (review.menuItemId) {
      await updateMenuItemRating(review.menuItemId)
    }

    return { success: true }
  } catch (error) {
    console.error("Error deleting review:", error)
    return { error: "Failed to delete review" }
  }
}

export async function markHelpful(reviewId: string) {
  try {
    const review = await prisma.review.update({
      where: { id: reviewId },
      data: {
        helpfulCount: {
          increment: 1
        }
      }
    })

    return { success: true, helpfulCount: review.helpfulCount }
  } catch (error) {
    console.error("Error marking review as helpful:", error)
    return { error: "Failed to mark review as helpful" }
  }
}

async function updateRestaurantRating(restaurantId: string) {
  const reviews = await prisma.review.findMany({
    where: { restaurantId },
    select: { rating: true }
  })

  if (reviews.length === 0) return

  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length

  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: {
      rating: avgRating,
      reviewCount: reviews.length
    }
  })
}

async function updateMenuItemRating(menuItemId: string) {
  const reviews = await prisma.review.findMany({
    where: { menuItemId },
    select: { rating: true }
  })

  if (reviews.length === 0) return

  await prisma.menuItem.update({
    where: { id: menuItemId },
    data: {
      reviewCount: reviews.length
    }
  })
}

export async function getReviewStats(restaurantId: string) {
  try {
    const reviews = await prisma.review.findMany({
      where: { restaurantId },
      select: { rating: true }
    })

    const total = reviews.length
    const avgRating = total > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
      : 0

    const ratingBreakdown = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length
    }

    return {
      total,
      avgRating,
      ratingBreakdown
    }
  } catch (error) {
    console.error("Error fetching review stats:", error)
    return {
      total: 0,
      avgRating: 0,
      ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    }
  }
}
