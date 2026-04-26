import prisma from "@yum-cart/database"
import { calculateDistance } from "@yum-cart/lib"
import { cookies } from "next/headers"
import { HeroSection } from "@/components/home/hero-section"
import { CategoryGrid } from "@/components/home/category-grid"
import { RestaurantGrid } from "@/components/home/restaurant-grid"

// Home Page Component
export default async function Home(props: { searchParams: Promise<{ category?: string }> }) {
  const searchParams = await props.searchParams;
  const category = searchParams?.category;

  type RestaurantWhere = {
    cuisine?: string | { in: string[] }
    city?: string
  }

  const where: RestaurantWhere = {}

  if (category) {
    if (category === "Chinese") {
      where.cuisine = { in: ["Chinese", "Asian", "Oriental", "Multi-cuisine"] }
    } else if (category === "Fast Food") {
      where.cuisine = { in: ["Fast Food", "Continental", "Burgers", "Pizza", "Cafe", "Seafood"] }
    } else if (category === "Biryani") {
      where.cuisine = { in: ["Biryani", "Mughlai", "Lucknowi", "Hyderabadi", "Andhra", "Chettinad"] }
    } else if (category === "Desserts") {
      where.cuisine = { in: ["Desserts", "Bakery", "Ice Cream", "Sweets"] }
    } else if (category === "North Indian") {
      where.cuisine = { in: ["North Indian", "Punjabi", "Mughlai", "Rajasthani", "Lucknowi"] }
    } else if (category === "South Indian") {
      where.cuisine = { in: ["South Indian", "Kerala", "Andhra", "Chettinad", "Malabar", "Udupi"] }
    } else {
      where.cuisine = category
    }
  }

  // Location Logic
  const cookieStore = await cookies()
  const userLocCookie = cookieStore.get("user_location")
  const userCityFilter = cookieStore.get("user_city_filter")?.value

  const queryWhere: RestaurantWhere = { ...where }
  if (userCityFilter) {
    queryWhere.city = decodeURIComponent(userCityFilter)
  }

  const restaurants = await prisma.restaurant.findMany({
    where: queryWhere,
    include: { menu: true }
  })

  let sortedRestaurants = [...restaurants]

  if (userLocCookie && !userCityFilter) {
    const [latStr, lngStr] = userLocCookie.value.split(",")
    const userLat = parseFloat(latStr)
    const userLng = parseFloat(lngStr)

    sortedRestaurants = sortedRestaurants.map(r => ({
      ...r,
      distance: calculateDistance(userLat, userLng, r.latitude, r.longitude)
    }))
      .filter(r => r.distance <= 20)
      .sort((a, b) => a.distance - b.distance)
  } else {
    sortedRestaurants.sort((a, b) => b.rating - a.rating)
  }

  const title = category
    ? `${category} Restaurants`
    : userLocCookie
      ? "Restaurants Near You"
      : "Popular Across India";

  return (
    <div className="bg-gradient-to-b from-gray-50 via-white to-gray-50/50 min-h-screen">
      <HeroSection />

      <CategoryGrid activeCategory={category} />

      <RestaurantGrid
        restaurants={sortedRestaurants}
        title={title}
      />
    </div>
  )
}
