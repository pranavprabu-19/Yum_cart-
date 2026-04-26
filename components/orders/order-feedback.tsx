"use client"

import { useState, useEffect } from "react"
import { Star, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { submitFeedback, getOrderFeedback } from "@/actions/order-feedback"

interface OrderFeedbackProps {
  orderId: string
  orderStatus: string
}

export default function OrderFeedback({ orderId, orderStatus }: OrderFeedbackProps) {
  const [showForm, setShowForm] = useState(false)
  const [deliveryRating, setDeliveryRating] = useState(0)
  const [restaurantRating, setRestaurantRating] = useState(0)
  const [foodRating, setFoodRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [existingFeedback, setExistingFeedback] = useState<any>(null)

  useEffect(() => {
    if (orderStatus === "DELIVERED") {
      loadFeedback()
    }
  }, [orderId, orderStatus])

  const loadFeedback = async () => {
    const result = await getOrderFeedback(orderId)
    if (result.feedback) {
      setExistingFeedback(result.feedback)
      setDeliveryRating(result.feedback.deliveryRating || 0)
      setRestaurantRating(result.feedback.restaurantRating || 0)
      setFoodRating(result.feedback.foodRating || 0)
      setComment(result.feedback.comment || "")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (deliveryRating === 0 && restaurantRating === 0 && foodRating === 0) {
      setError("Please provide at least one rating")
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitFeedback(orderId, {
        deliveryRating: deliveryRating > 0 ? deliveryRating : undefined,
        restaurantRating: restaurantRating > 0 ? restaurantRating : undefined,
        foodRating: foodRating > 0 ? foodRating : undefined,
        comment: comment || undefined
      })

      if (result.error) {
        setError(result.error)
      } else {
        setExistingFeedback(result.feedback)
        setShowForm(false)
        alert("Thank you for your feedback!")
      }
    } catch (err) {
      setError("Failed to submit feedback. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderStatus !== "DELIVERED") {
    return null
  }

  if (existingFeedback && !showForm) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Your Feedback
        </h3>
        <div className="space-y-3">
          {deliveryRating > 0 && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Delivery Experience</p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < deliveryRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          {restaurantRating > 0 && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Restaurant</p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < restaurantRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          {foodRating > 0 && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Food Quality</p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < foodRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          {comment && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Comment</p>
              <p className="text-sm text-gray-700">{comment}</p>
            </div>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(true)}
            className="mt-2"
          >
            Edit Feedback
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5" />
        Rate Your Experience
      </h3>

      {!showForm ? (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full bg-orange-600 hover:bg-orange-700"
        >
          Submit Feedback
        </Button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delivery Experience
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setDeliveryRating(rating)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-6 w-6 ${
                      rating <= deliveryRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Restaurant
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setRestaurantRating(rating)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-6 w-6 ${
                      rating <= restaurantRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Food Quality
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setFoodRating(rating)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-6 w-6 ${
                      rating <= foodRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              placeholder="Share your experience..."
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="button"
              onClick={() => setShowForm(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
