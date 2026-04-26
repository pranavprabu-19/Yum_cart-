"use client"

import { useState, useEffect } from "react"
import { Star, Filter, MessageSquare } from "lucide-react"
import ReviewCard from "./review-card"
import ReviewForm from "./review-form"
import { getReviews, getReviewStats, deleteReview, markHelpful } from "@/actions/reviews"

interface RestaurantReviewsProps {
  restaurantId: string
  menuItemId?: string
  currentUserId?: string
}

export default function RestaurantReviews({
  restaurantId,
  menuItemId,
  currentUserId
}: RestaurantReviewsProps) {
  const [reviews, setReviews] = useState<any[]>([])
  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  })
  const [filter, setFilter] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingReview, setEditingReview] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const loadReviews = async () => {
    setLoading(true)
    try {
      const [reviewsData, statsData] = await Promise.all([
        getReviews(restaurantId, menuItemId, 10, page * 10),
        getReviewStats(restaurantId)
      ])

      if (page === 0) {
        setReviews(reviewsData.reviews)
      } else {
        setReviews(prev => [...prev, ...reviewsData.reviews])
      }
      setHasMore(reviewsData.hasMore)
      setStats(statsData)
    } catch (error) {
      console.error("Error loading reviews:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [restaurantId, menuItemId, page, filter])

  const filteredReviews = filter
    ? reviews.filter(r => r.rating === filter)
    : reviews

  const handleMarkHelpful = async (reviewId: string) => {
    const result = await markHelpful(reviewId)
    if (result.success) {
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId
            ? { ...r, helpfulCount: result.helpfulCount }
            : r
        )
      )
    }
  }

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return

    const result = await deleteReview(reviewId)
    if (result.success) {
      setReviews(prev => prev.filter(r => r.id !== reviewId))
      loadReviews()
    }
  }

  const handleSuccess = () => {
    setShowForm(false)
    setEditingReview(null)
    setPage(0)
    loadReviews()
  }

  return (
    <div className="space-y-6">
      {/* Stats and Rating Breakdown */}
      <div className="bg-white border border-gray-100 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-orange-600" />
              Reviews
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {stats.total} {stats.total === 1 ? "review" : "reviews"}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-gray-900">
                {stats.avgRating.toFixed(1)}
              </span>
              <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Rating Breakdown */}
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(rating => {
            const count = stats.ratingBreakdown[rating as keyof typeof stats.ratingBreakdown]
            const percentage = stats.total > 0 ? (count / stats.total) * 100 : 0
            return (
              <div
                key={rating}
                className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
                onClick={() => setFilter(filter === rating ? null : rating)}
              >
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-400 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
              </div>
            )
          })}
        </div>

        {filter && (
          <button
            onClick={() => setFilter(null)}
            className="mt-4 text-sm text-orange-600 hover:text-orange-700 font-medium"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Write Review Button */}
      {currentUserId && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full sm:w-auto px-6 py-3 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-colors"
        >
          Write a Review
        </button>
      )}

      {/* Review Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                {editingReview ? "Edit Review" : "Write a Review"}
              </h3>
              <button
                onClick={() => {
                  setShowForm(false)
                  setEditingReview(null)
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <ReviewForm
              restaurantId={restaurantId}
              menuItemId={menuItemId}
              existingReview={editingReview}
              onSuccess={handleSuccess}
              onCancel={() => {
                setShowForm(false)
                setEditingReview(null)
              }}
            />
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {loading && page === 0 ? (
          <div className="text-center py-8 text-gray-500">Loading reviews...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No reviews yet. Be the first to review!
          </div>
        ) : (
          <>
            {filteredReviews.map(review => (
              <ReviewCard
                key={review.id}
                review={review}
                onMarkHelpful={handleMarkHelpful}
                onEdit={(id) => {
                  setEditingReview(reviews.find(r => r.id === id))
                  setShowForm(true)
                }}
                onDelete={handleDelete}
                currentUserId={currentUserId}
              />
            ))}
            {hasMore && (
              <button
                onClick={() => setPage(prev => prev + 1)}
                className="w-full py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Load More Reviews
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
