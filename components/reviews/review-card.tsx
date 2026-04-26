"use client"

import { Star, ThumbsUp, MoreVertical } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

function formatDistanceToNow(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`
  if (weeks > 0) return `${weeks} week${weeks > 1 ? 's' : ''} ago`
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  return 'just now'
}

interface ReviewCardProps {
  review: {
    id: string
    rating: number
    comment?: string | null
    images?: string[]
    helpfulCount: number
    createdAt: Date
    user: {
      id: string
      name: string
      email: string
    }
  }
  onMarkHelpful?: (reviewId: string) => void
  onEdit?: (reviewId: string) => void
  onDelete?: (reviewId: string) => void
  currentUserId?: string
}

export default function ReviewCard({ 
  review, 
  onMarkHelpful, 
  onEdit, 
  onDelete,
  currentUserId 
}: ReviewCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const isOwnReview = currentUserId === review.user.id

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold">
            {review.user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="font-bold text-gray-900">{review.user.name}</h4>
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          {isOwnReview && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <MoreVertical className="h-4 w-4 text-gray-500" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[120px]">
                  {onEdit && (
                    <button
                      onClick={() => {
                        onEdit(review.id)
                        setShowMenu(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 rounded-t-lg"
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => {
                        onDelete(review.id)
                        setShowMenu(false)
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {review.comment && (
        <p className="text-gray-700 mb-4 leading-relaxed">{review.comment}</p>
      )}

      {review.images && review.images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
          {review.images.map((img, idx) => (
            <div key={idx} className="relative h-24 sm:h-32 rounded-lg overflow-hidden">
              <Image
                src={img}
                alt={`Review image ${idx + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-50">
        <button
          onClick={() => onMarkHelpful?.(review.id)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 transition-colors"
        >
          <ThumbsUp className="h-4 w-4" />
          <span>Helpful ({review.helpfulCount})</span>
        </button>
      </div>
    </div>
  )
}
