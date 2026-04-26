import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { getFavorites } from "@/actions/favorites"
import RestaurantCard from "@/components/restaurant-card"
import { Heart } from "lucide-react"

export default async function FavoritesPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const result = await getFavorites()
    const favorites = result.favorites

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <Heart className="h-6 w-6 text-red-500 fill-current" />
                    Favorite Restaurants
                </h2>
                <p className="text-gray-500">Your saved restaurants</p>
            </div>

            {favorites.length === 0 ? (
                <div className="bg-white p-12 rounded-xl shadow-sm border border-gray-100 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Heart className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">No favorites yet</h3>
                    <p className="text-gray-500 mb-6">Start adding restaurants to your favorites!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {favorites.map(restaurant => (
                        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                    ))}
                </div>
            )}
        </div>
    )
}
