
import { PrismaClient } from "@prisma/client"
import { globalRestaurants } from "./seed-data/global"
import { tamilNaduRestaurants } from "./seed-data/tamil-nadu"
import { karnatakaRestaurants } from "./seed-data/karnataka"
import { keralaRestaurants } from "./seed-data/kerala"
import { punjabRestaurants } from "./seed-data/punjab"
import { gujaratRestaurants } from "./seed-data/gujarat"
import { maharashtraRestaurants } from "./seed-data/maharashtra"
import { rajasthanRestaurants } from "./seed-data/rajasthan"
import { westBengalRestaurants } from "./seed-data/west-bengal"
import { uttarPradeshRestaurants } from "./seed-data/uttar-pradesh"

const prisma = new PrismaClient()

async function seedRestaurants(restaurants: any[]) {
    for (const r of restaurants) {
        const existingRestaurant = await prisma.restaurant.findFirst({
            where: { name: r.name }
        })

        if (existingRestaurant) {
            console.log(`🔄 Updating existing restaurant: ${r.name} with ${r.menu.length} menu items...`)

            // 0. Fetch existing items to clean up relations
            const existingItems = await prisma.menuItem.findMany({
                where: { restaurantId: existingRestaurant.id },
                select: { id: true }
            })
            const existingItemIds = existingItems.map(i => i.id)

            if (existingItemIds.length > 0) {
                // 0a. Clear related CartItems
                await prisma.cartItem.deleteMany({
                    where: { menuItemId: { in: existingItemIds } }
                })

                // 0b. Clear related OrderItems (Warning: This clears history for these specific items)
                await prisma.orderItem.deleteMany({
                    where: { menuItemId: { in: existingItemIds } }
                })
            }

            // 1. Clear existing menu items to prevent duplicates/mixing
            await prisma.menuItem.deleteMany({
                where: { restaurantId: existingRestaurant.id }
            })

            // 2. Update Restaurant & Add New Menu
            await prisma.restaurant.update({
                where: { id: existingRestaurant.id },
                data: {
                    description: r.description,
                    image: r.image,
                    address: r.address,
                    rating: r.rating,
                    cuisine: r.cuisine,
                    latitude: r.latitude,
                    longitude: r.longitude,
                    // @ts-ignore
                    city: r.city,
                    // @ts-ignore
                    state: r.state,
                    openTime: r.timing?.opens || "07:00",
                    closeTime: r.timing?.closes || "22:00",
                    menu: {
                        create: r.menu.map((item: any) => ({
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            isVeg: item.isVeg,
                            category: item.category,
                            image: item.image || r.image // Use item image if available, else restaurant image
                        }))
                    }
                }
            })
        } else {
            console.log(`✨ Creating new restaurant: ${r.name} with ${r.menu.length} menu items...`)

            await prisma.restaurant.create({
                data: {
                    name: r.name,
                    description: r.description,
                    image: r.image,
                    address: r.address,
                    rating: r.rating,
                    cuisine: r.cuisine,
                    region: "IN",
                    currency: "INR",
                    latitude: r.latitude,
                    longitude: r.longitude,
                    // @ts-ignore
                    city: r.city,
                    // @ts-ignore
                    state: r.state,
                    openTime: r.timing?.opens || "07:00",
                    closeTime: r.timing?.closes || "22:00",
                    menu: {
                        create: r.menu.map((item: any) => ({
                            name: item.name,
                            description: item.description,
                            price: item.price,
                            isVeg: item.isVeg,
                            category: item.category,
                            image: item.image || r.image
                        }))
                    }
                }
            })
        }
    }
}

async function main() {
    console.log("🚀 Starting Multi-Region Seeding...")

    // 1. Seed Global (Base data, includes Delhi)
    console.log("\n--- Seeding Global / Delhi Data ---")
    await seedRestaurants(globalRestaurants)

    // 2. Seed Specific Regions (Overwrites/Enhances Global data)
    console.log("\n--- Seeding Tamil Nadu ---")
    await seedRestaurants(tamilNaduRestaurants)

    console.log("\n--- Seeding Karnataka ---")
    await seedRestaurants(karnatakaRestaurants)

    console.log("\n--- Seeding Kerala ---")
    await seedRestaurants(keralaRestaurants)

    console.log("\n--- Seeding Punjab ---")
    await seedRestaurants(punjabRestaurants)

    console.log("\n--- Seeding Gujarat ---")
    await seedRestaurants(gujaratRestaurants)

    console.log("\n--- Seeding Maharashtra ---")
    await seedRestaurants(maharashtraRestaurants)

    console.log("\n--- Seeding Rajasthan ---")
    await seedRestaurants(rajasthanRestaurants)

    console.log("\n--- Seeding West Bengal ---")
    await seedRestaurants(westBengalRestaurants)

    console.log("\n--- Seeding Uttar Pradesh ---")
    await seedRestaurants(uttarPradeshRestaurants)

    console.log("\n✅ All Regions Seeded Successfully!")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
