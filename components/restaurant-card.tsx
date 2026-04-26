import Image from "next/image"
import Link from "next/link"
import { Star, Clock, MapPin, Sparkles } from "lucide-react"
import { type Restaurant } from "@prisma/client"
import FavoriteButton from "./favorite-button"

export default function RestaurantCard({ restaurant }: { restaurant: Restaurant & { distance?: number } }) {
    const isPremiumPartner = (restaurant as any).isPremiumPartner || false
    
    return (
        <Link 
            href={`/restaurant/${restaurant.id}`} 
            className="group premium-card block overflow-hidden"
        >
            {/* Premium Badge */}
            {isPremiumPartner && (
                <div className="absolute top-3 left-3 z-10 premium-badge">
                    <Sparkles className="h-3 w-3" />
                    <span>Premium</span>
                </div>
            )}

            {/* Favorite Button */}
            <div className="absolute top-3 right-3 z-10">
                <FavoriteButton restaurantId={restaurant.id} />
            </div>

            <div className="relative h-56 w-full bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden gpu-accelerated">
                <Image
                    src={restaurant.image || "/placeholder.jpg"}
                    alt={restaurant.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 ease-out"
                    loading="lazy"
                />
                
                {/* Time Badge */}
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl text-xs font-bold shadow-xl flex items-center gap-1.5 border border-white/50 z-10">
                    <Clock className="w-3.5 h-3.5 text-gray-600" />
                    <span className="text-gray-800">{restaurant.openTime} - {restaurant.closeTime}</span>
                </div>

                {/* Rating Badge */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-gradient-to-r from-green-500 to-emerald-600 px-3 py-1.5 rounded-xl text-white text-sm font-bold shadow-lg z-10">
                    <Star className="h-4 w-4 fill-current" />
                    <span>{restaurant.rating.toFixed(1)}</span>
                </div>
            </div>

            <div className="p-4 sm:p-5 relative bg-white">
                <div className="mb-2 sm:mb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-gradient transition-all duration-300 line-clamp-1">
                            {restaurant.name}
                        </h3>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                        <p className="text-[10px] sm:text-xs font-bold text-orange-600 uppercase tracking-wider bg-orange-50 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg">
                            {restaurant.cuisine || "Multi-cuisine"}
                        </p>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">{restaurant.description}</p>
                </div>
                
                <div className="pt-3 sm:pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs text-gray-500 min-w-0">
                        <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                        <span className="truncate">{restaurant.address.split(',')[0]}</span>
                    </div>
                    {restaurant.distance ? (
                        <span className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-bold text-orange-600 bg-orange-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg flex-shrink-0">
                            <span>{restaurant.distance.toFixed(1)} km</span>
                        </span>
                    ) : (
                        <span className="text-xs sm:text-sm font-bold text-green-600 bg-green-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-lg flex-shrink-0">
                            Free Delivery
                        </span>
                    )}
                </div>
            </div>

        </Link>
    )
}
