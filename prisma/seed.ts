import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    // Clear existing
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.menuItem.deleteMany()
    await prisma.restaurant.deleteMany()
    await prisma.user.deleteMany()

    // Create Default User
    const hashedPassword = await import("bcryptjs").then(bcrypt => bcrypt.hash("password", 10))
    await prisma.user.create({
        data: {
            email: "test@example.com",
            name: "Test User",
            password: hashedPassword,
            address: "Anna Nagar, Chennai, TN",
            latitude: 13.0850,
            longitude: 80.2100,
            role: "USER"
        }
    })

    const restaurants = [
        {
            name: "Madurai Mess",
            description: "Authentic Tamil Nadu Breakfast & Meals",
            image: "https://images.unsplash.com/photo-1589301760557-cf78c22bb70c?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800",
            address: "12, Gandhi Road, Chennai, TN",
            rating: 4.8,
            cuisine: "South Indian",
            latitude: 13.0827,
            longitude: 80.2707,
            menu: [
                { name: "Idli (2 pcs)", description: "Steamed rice cakes served with sambar and chutney", price: 40, image: "/food/idli-v2.jpg", isVeg: true, category: "Breakfast" },
                { name: "Masala Dosa", description: "Crispy crepe filled with spiced potato mash", price: 80, image: "/food/masala-dosa-v2.jpg", isVeg: true, category: "Breakfast" },
                { name: "Ven Pongal", description: "Rice and lentil porridge", price: 60, image: "/food/ven-pongal-v2.jpg", isVeg: true, category: "Breakfast" },
                { name: "Medhu Vada (2 pcs)", description: "Crispy lentil donuts", price: 50, image: "/food/medhu-vada-v2.jpg", isVeg: true, category: "Snacks" },
            ]
        },
        {
            name: "Dragon Wok",
            description: "Indo-Chinese Fusion",
            image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80",
            address: "5th Avenue, Chennai, TN",
            rating: 4.5,
            cuisine: "Chinese",
            latitude: 13.0850,
            longitude: 80.2100,
            menu: [
                { name: "Chicken Fried Rice", description: "Wok-tossed rice with chicken and veggies", price: 180, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: false, category: "Main Course" },
                { name: "Chicken 65", description: "Spicy, deep-fried chicken chunks", price: 200, image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&q=80", isVeg: false, category: "Starter" },
                { name: "Gobi Manchurian", description: "Cauliflower florets in spicy manchurian sauce", price: 160, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Starter" },
            ]
        },
        {
            name: "The Burger Joint",
            description: "Juicy Gourmet Burgers",
            image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80",
            address: "42, Food Street, Bangalore, KA",
            rating: 4.3,
            cuisine: "Burgers",
            latitude: 12.9716,
            longitude: 77.5946,
            menu: [
                { name: "Classic Cheese Burger", description: "Beef patty with cheddar cheese and fresh veggies", price: 250, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: false, category: "Burgers" },
                { name: "Crispy Chicken Burger", description: "Fried chicken breast with spicy mayo", price: 220, image: "https://images.unsplash.com/photo-1615297348756-371e95e33288?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: false, category: "Burgers" },
                { name: "Veggie Supreme Burger", description: "Crispy vegetable patty with tangy sauce", price: 180, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Burgers" },
            ]
        },
        {
            name: "Chai Point",
            description: "Tea, Coffee & Quick Bites",
            image: "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?w=800&q=80",
            address: "Cyber City, Hyderabad, TS",
            rating: 4.4,
            cuisine: "Beverages",
            latitude: 17.3850,
            longitude: 78.4867,
            menu: [
                { name: "Masala Chai", description: "Spiced Indian tea", price: 60, image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Beverages" },
                { name: "Filter Coffee", description: "South Indian style filter coffee", price: 50, image: "https://images.unsplash.com/photo-1621217646536-2244ab980c58?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Beverages" },
                { name: "Bun Maska", description: "Buttered bun", price: 40, image: "https://images.unsplash.com/photo-1610452297672-04473b984534?w=800&q=80", isVeg: true, category: "Snacks" },
            ]
        },
        {
            name: "Green Salad Co.",
            description: "Healthy Salads & Bowls",
            image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80",
            address: "Indiranagar, Bangalore, KA",
            rating: 4.7,
            cuisine: "Healthy",
            latitude: 12.9784,
            longitude: 77.6408,
            menu: [
                { name: "Greek Salad", description: "Fresh veggies, feta cheese, and olives", price: 280, image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Salads" },
                { name: "Quinoa Bowl", description: "Quinoa with roasted veggies and lemon dressing", price: 320, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Bowls" },
                { name: "Avocado Toast", description: "Sourdough toast topped with smashed avocado", price: 250, image: "https://images.unsplash.com/photo-1588137372308-15f75323a51d?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Breakfast" },
            ]
        },
        {
            name: "Dessert Haven",
            description: "Cakes, Pastries & Ice Creams",
            image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80",
            address: "MG Road, Pune, MH",
            rating: 4.8,
            cuisine: "Desserts",
            latitude: 18.5204,
            longitude: 73.8567,
            menu: [
                { name: "Chocolate Truffle Cake", description: "Rich chocolate layer cake", price: 150, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Cakes" },
                { name: "Blueberry Cheesecake", description: "Creamy cheesecake with blueberry topping", price: 180, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Cakes" },
                { name: "Vanilla Bean Ice Cream", description: "Classic vanilla ice cream scoop", price: 80, image: "https://images.unsplash.com/photo-1560008581-09826d1de69e?ixlib=rb-4.1.0&q=85&fm=jpg&crop=entropy&cs=srgb&w=800", isVeg: true, category: "Ice Cream" },
            ]
        },
        // Adding more to ensure lists
        {
            name: "Saravana Bhavan",
            description: "World Famous South Indian Vegetarian",
            image: "https://images.unsplash.com/photo-1517244683847-7454b94e1b65?w=800&q=80",
            address: "T Nagar, Chennai, TN",
            rating: 4.5,
            cuisine: "South Indian",
            latitude: 13.0334,
            longitude: 80.2284,
            menu: [
                { name: "Mini Tiffin", description: "Assortment of breakfast items", price: 120, image: "https://images.unsplash.com/photo-1690045435017-d5d4da889508?w=800&q=80", isVeg: true, category: "Breakfast" },
                { name: "Rava Dosa", description: "Semolina crepe", price: 90, image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=800&q=80", isVeg: true, category: "Breakfast" }
            ]
        },
        {
            name: "Beijing Bites",
            description: "Authentic Chinese Cuisine",
            image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80",
            address: "Koramangala, Bangalore, KA",
            rating: 4.2,
            cuisine: "Chinese",
            latitude: 12.9352,
            longitude: 77.6245,
            menu: [
                { name: "Dim Sums", description: "Steamed dumplings", price: 200, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&q=80", isVeg: false, category: "Starters" },
                { name: "Kung Pao Chicken", description: "Spicy stir-fry chicken", price: 250, image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&q=80", isVeg: false, category: "Main Course" }
            ]
        }
    ]

    for (const r of restaurants) {
        await prisma.restaurant.create({
            data: {
                name: r.name,
                description: r.description,
                image: r.image,
                address: r.address,
                rating: r.rating,
                cuisine: r.cuisine,
                latitude: r.latitude,
                longitude: r.longitude,
                menu: {
                    create: r.menu
                }
            }
        })
    }

    console.log("Seeding completed")
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
