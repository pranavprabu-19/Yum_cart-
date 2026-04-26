import prisma from "@yum-cart/database"
import Image from "next/image"
import { Star, MapPin, ArrowLeft, Clock, Navigation } from "lucide-react"
import { notFound } from "next/navigation"
import Link from "next/link"
import MenuSection from "@/components/menu-section"
import OpenStatusBadge from "@/components/open-status-badge"
import RestaurantReviews from "@/components/reviews/restaurant-reviews"
import { auth } from "@/auth"
import MapContainer from "@/components/map-container"
import { calculateDistance, estimateDeliveryTime } from "@/lib/distance"

import { StructuredData } from "@/components/seo/structured-data"

export default async function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const restaurant = await prisma.restaurant.findUnique({
        where: { id },
        include: { menu: true }
    })

    if (!restaurant) return notFound()

    const session = await auth()
    let currentUserId: string | undefined
    if (session?.user?.email) {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true }
        })
        currentUserId = user?.id
    }

    return (
        <div className="bg-gray-50 dark:bg-black min-h-screen pb-20">
            <StructuredData type="Restaurant" data={restaurant} />

            {/* Back Button Overlay */}
            <div className="absolute top-20 left-4 z-10">
                <Link href="/" className="bg-white/90 dark:bg-black/50 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white dark:hover:bg-gray-900 transition-colors block border dark:border-gray-800">
                    <ArrowLeft className="h-6 w-6 text-gray-800 dark:text-gray-200" />
                </Link>
            </div>

            <div className="relative h-64 md:h-80 bg-gray-900">
                <Image
                    src={restaurant.image || "/placeholder.jpg"}
                    alt={restaurant.name}
                    fill
                    className="object-cover opacity-60"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent p-6 md:p-10">
                    <div className="container mx-auto">
                        <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{restaurant.name}</h1>
                        <p className="text-gray-200 mb-4">{restaurant.description}</p>
                        <div className="flex flex-wrap gap-4 text-white text-sm">
                            <div className="flex items-center gap-1 bg-green-600 px-2 py-1 rounded">
                                <span>{restaurant.rating}</span>
                                <Star className="h-3 w-3 fill-current" />
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{restaurant.address}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <OpenStatusBadge openTime={restaurant.openTime} closeTime={restaurant.closeTime} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    <div className="lg:col-span-2 space-y-6 sm:space-y-8 order-2 lg:order-1">
                        <MenuSection
                            menu={restaurant.menu}
                            restaurantId={restaurant.id}
                            currency={restaurant.currency}
                            region={restaurant.region}
                            openTime={restaurant.openTime}
                            closeTime={restaurant.closeTime}
                        />
                        <RestaurantReviews
                            restaurantId={restaurant.id}
                            currentUserId={currentUserId}
                        />
                    </div>

                    <div className="lg:col-span-1 order-1 lg:order-2">
                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4 sm:p-6 lg:sticky lg:top-24">
                            <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                                <MapPin className="h-5 w-5 text-orange-600 dark:text-orange-500" />
                                Delivery Estimate
                            </h3>

                            <div className="h-48 mb-4">
                                <DeliveryMap restaurant={restaurant} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    )
}

async function DeliveryMap({ restaurant }: { restaurant: any }) {
    const session = await auth()

    let userLat = 13.0850
    let userLng = 80.2100
    let userAddress = "Current Location"

    if (session?.user?.email) {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        })
        if (user && user.latitude && user.longitude) {
            userLat = user.latitude
            userLng = user.longitude
            userAddress = user.address || "Saved Address"
        }
    }

    const distance = calculateDistance(
        restaurant.latitude || 12.9716,
        restaurant.longitude || 77.5946,
        userLat,
        userLng
    )

    const time = estimateDeliveryTime(distance)

    return (
        <div className="space-y-4">
            <div className="h-48 rounded-xl overflow-hidden relative border dark:border-gray-700">
                <MapContainer
                    restaurant={{
                        lat: restaurant.latitude || 12.9716,
                        lng: restaurant.longitude || 77.5946,
                        name: restaurant.name
                    }}
                    user={{
                        lat: userLat,
                        lng: userLng,
                        address: userAddress
                    }}
                    isOrderActive={false}
                />
            </div>

            <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Navigation className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="font-medium">{distance} km</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <Clock className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <span className="font-bold text-green-700 dark:text-green-400">{time} mins</span>
                </div>
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700">
                Estimated time based on traffic and preparation.
            </div>
        </div>
    )
}
