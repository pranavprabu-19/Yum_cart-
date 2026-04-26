"use client"

import { Heart } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

export default function FavoriteButton({ restaurantId }: { restaurantId?: string }) {
    const [isFavorite, setIsFavorite] = useState(false)

    return (
        <button
            onClick={(e) => {
                e.preventDefault()
                setIsFavorite(!isFavorite)
            }}
            className={cn(
                "p-2 rounded-full backdrop-blur-md transition-colors",
                isFavorite
                    ? "bg-red-500/10 text-red-500"
                    : "bg-black/20 text-white hover:bg-black/30"
            )}
        >
            <Heart className={cn("h-5 w-5", isFavorite && "fill-current")} />
        </button>
    )
}
