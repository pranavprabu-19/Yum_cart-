"use client"

import { useState, useEffect } from "react"
import { Heart } from "lucide-react"
import { toggleFavorite, isFavorite } from "@/actions/favorites"

interface FavoriteButtonProps {
  restaurantId: string
  className?: string
}

export default function FavoriteButton({ restaurantId, className = "" }: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkFavorite()
  }, [restaurantId])

  const checkFavorite = async () => {
    const result = await isFavorite(restaurantId)
    setFavorited(result)
    setLoading(false)
  }

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setLoading(true)
    const result = await toggleFavorite(restaurantId)
    if (result.success) {
      setFavorited(result.isFavorite)
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <button
        className={`p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm ${className}`}
        disabled
      >
        <Heart className="h-5 w-5 text-gray-400" />
      </button>
    )
  }

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:bg-white transition-colors ${className} ${
        favorited ? "text-red-500" : "text-gray-400"
      }`}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart className={`h-5 w-5 ${favorited ? "fill-current" : ""}`} />
    </button>
  )
}
