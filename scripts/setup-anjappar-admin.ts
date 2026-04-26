/**
 * Script to set up Anjappar Chettinad restaurant admin access
 * Run with: npx ts-node scripts/setup-anjappar-admin.ts
 */

import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("Setting up Anjappar Chettinad restaurant admin...")

    // Find the restaurant
    const restaurant = await prisma.restaurant.findFirst({
        where: {
            name: {
                contains: "Anjappar"
            }
        }
    })

    if (!restaurant) {
        console.log("Anjappar restaurant not found. Creating it...")

        const newRestaurant = await prisma.restaurant.create({
            data: {
                name: "Anjappar Chettinad",
                description: "Authentic Chettinad cuisine with traditional recipes passed down through generations",
                phone: "9876543210",
                email: "anjappar@restaurant.com",
                address: "123 Anna Nagar, Chennai",
                city: "Chennai",
                state: "Tamil Nadu",
                pincode: "600040",
                cuisine: "South Indian,Chettinad",
                restaurantType: "RESTAURANT",
                gstin: "33AABCU9603R1ZM",
                panNumber: "AABCU9603R",
                fssaiLicense: "12345678901234",
                upiId: "anjappar@paytm",
                bankAccountName: "Anjappar Restaurants Pvt Ltd",
                bankAccountNo: "1234567890",
                bankName: "HDFC Bank",
                bankIfsc: "HDFC0001234",
                openTime: "11:00",
                closeTime: "23:00",
                status: "ACTIVE",
                isOpen: true,
                rating: 4.5,
                reviewCount: 150
            }
        })

        console.log(`Created restaurant: ${newRestaurant.name} (${newRestaurant.id})`)

        // Add sample menu items
        const menuItems = [
            { name: "Chettinad Chicken", price: 320, category: "Main Course", isVeg: false, description: "Spicy chicken cooked in traditional Chettinad masala" },
            { name: "Mutton Kola Urundai", price: 280, category: "Starters", isVeg: false, description: "Crispy mutton keema balls" },
            { name: "Chicken 65", price: 220, category: "Starters", isVeg: false, description: "Crispy fried chicken with spices" },
            { name: "Paneer Chettinad", price: 240, category: "Main Course", isVeg: true, description: "Paneer in Chettinad gravy" },
            { name: "Egg Kothu Parotta", price: 150, category: "Main Course", isVeg: false, description: "Shredded parotta with egg and spices" },
            { name: "Chicken Biryani", price: 280, category: "Biryani", isVeg: false, description: "Aromatic biryani with tender chicken" },
            { name: "Mutton Biryani", price: 320, category: "Biryani", isVeg: false, description: "Fragrant rice with succulent mutton" },
            { name: "Vegetable Biryani", price: 180, category: "Biryani", isVeg: true, description: "Mixed vegetables in aromatic rice" },
            { name: "Parotta", price: 30, category: "Breads", isVeg: true, description: "Layered flaky flatbread" },
            { name: "Filter Coffee", price: 40, category: "Beverages", isVeg: true, description: "Traditional South Indian filter coffee" },
        ]

        for (const item of menuItems) {
            await prisma.menuItem.create({
                data: {
                    ...item,
                    restaurantId: newRestaurant.id,
                    spiceLevel: 3,
                    available: true
                }
            })
        }
        console.log(`Added ${menuItems.length} menu items`)

        // Use the new restaurant
        await setupAdmin(newRestaurant.id)
    } else {
        console.log(`Found restaurant: ${restaurant.name} (${restaurant.id})`)
        await setupAdmin(restaurant.id)
    }
}

async function setupAdmin(restaurantId: string) {
    // Check if user already exists
    let user = await prisma.user.findUnique({
        where: { email: "anjappar@admin.com" }
    })

    if (!user) {
        // Create new user
        const hashedPassword = await bcrypt.hash("anjappar123", 10)
        user = await prisma.user.create({
            data: {
                email: "anjappar@admin.com",
                password: hashedPassword,
                name: "Anjappar Admin",
                phone: "9876543210",
                role: "RESTAURANT_ADMIN"
            }
        })
        console.log(`Created user: ${user.email}`)
    } else {
        // Update role if needed
        if (user.role !== "RESTAURANT_ADMIN") {
            user = await prisma.user.update({
                where: { id: user.id },
                data: { role: "RESTAURANT_ADMIN" }
            })
        }
        console.log(`User already exists: ${user.email}`)
    }

    // Check if RestaurantAdmin link exists
    const prismaAny = prisma as any
    if (prismaAny.restaurantAdmin) {
        const existingLink = await prismaAny.restaurantAdmin.findFirst({
            where: {
                userId: user.id,
                restaurantId: restaurantId
            }
        })

        if (!existingLink) {
            await prismaAny.restaurantAdmin.create({
                data: {
                    userId: user.id,
                    restaurantId: restaurantId,
                    role: "OWNER"
                }
            })
            console.log(`Linked user to restaurant as OWNER`)
        } else {
            console.log(`User already linked to restaurant`)
        }
    }

    console.log("\n========================================")
    console.log("SETUP COMPLETE!")
    console.log("========================================")
    console.log("Restaurant Admin Login:")
    console.log("  URL: http://localhost:3001/restaurant-admin/login")
    console.log("  Email: anjappar@admin.com")
    console.log("  Password: anjappar123")
    console.log("========================================\n")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
