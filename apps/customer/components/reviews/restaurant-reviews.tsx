import { Star } from "lucide-react"

export default function RestaurantReviews({ restaurantId, currentUserId }: { restaurantId: string, currentUserId?: string }) {
    return (
        <div className="space-y-4">
            <h3 className="font-bold text-lg">Reviews & Ratings</h3>
            <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-4">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900 dark:text-white">4.5</div>
                        <div className="flex text-orange-500">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Star key={i} className={`h-3 w-3 ${i <= 4 ? "fill-current" : "text-gray-300"}`} />
                            ))}
                        </div>
                        <div className="text-xs text-gray-500">100+ ratings</div>
                    </div>
                </div>
            </div>

            <div className="text-center text-sm text-gray-500 py-8">
                Reviews are being loaded...
            </div>
        </div>
    )
}
