import bcrypt from "bcryptjs"

import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()


async function main() {
    console.log("🌱 Seeding India-wide Restaurants & Users...")

    // 1. Create Default Users
    console.log("Creating default users...")
    const hashedPassword = await bcrypt.hash("password", 10)

    const users = [
        { name: "Guest User", email: "guest@yumcart.com", role: "USER" },
        { name: "Test User", email: "test@yumcart.com", role: "USER" },
        { name: "Admin User", email: "admin@yumcart.com", role: "ADMIN" }
    ]

    for (const user of users) {
        const exists = await prisma.user.findUnique({ where: { email: user.email } })
        if (!exists) {
            await prisma.user.create({
                data: {
                    name: user.name,
                    email: user.email,
                    password: hashedPassword,
                    role: user.role,
                    walletBalance: 1000 // Give some starting cash
                }
            })
            console.log(`Created user: ${user.email}`)
        } else {
            console.log(`User exists: ${user.email}`)
        }
    }

    // 2. Add Sample Order for Guest User (for Stats/History)
    const guestUser = await prisma.user.findUnique({ where: { email: "guest@yumcart.com" } })
    if (guestUser) {
        // Find a restaurant to order from
        const restaurant = await prisma.restaurant.findFirst()
        if (restaurant) {
            // Find a menu item
            const item = await prisma.menuItem.findFirst({ where: { restaurantId: restaurant.id } })
            if (item) {
                await prisma.order.create({
                    data: {
                        userId: guestUser.id,
                        restaurantId: restaurant.id,
                        status: "DELIVERED",
                        total: item.price * 2,
                        items: {
                            create: {
                                menuItemId: item.id,
                                quantity: 2,
                                price: item.price
                            }
                        }
                    }
                })
                console.log("Created sample order for Guest User")
            }
        }
    }

    const cities = [
        {
            name: "Chennai",
            lat: 13.0827,
            lng: 80.2707,
            restaurants: [
                {
                    name: "Sangeetha Veg Restaurant",
                    description: "Authentic South Indian Vegetarian",
                    address: "Adyar, Chennai",
                    cuisine: "South Indian",
                    rating: 4.6,
                    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1000",
                    latDiff: 0.01, lngDiff: 0.01
                },
                {
                    name: "Anjappar Chettinad",
                    description: "World famous Chettinad cuisine",
                    address: "T. Nagar, Chennai",
                    cuisine: "Chettinad",
                    rating: 4.5,
                    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=1000",
                    latDiff: -0.01, lngDiff: 0.005,
                    upiId: "sanjhykkumarsivakumar@okicici"
                },
                {
                    name: "Dindigul Thalappakatti",
                    description: "Legendary Biryani since 1957",
                    address: "Velachery, Chennai",
                    cuisine: "Biryani",
                    rating: 4.7,
                    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=1000",
                    latDiff: 0.02, lngDiff: -0.01,
                    upiId: "thalappakatti@icici"
                },
                {
                    name: "Murugan Idli Shop",
                    description: "Softest Idlis and crispy Dosas",
                    address: "Besant Nagar, Chennai",
                    cuisine: "South Indian",
                    rating: 4.8,
                    image: "https://images.unsplash.com/photo-1589301760014-d92964563638?q=80&w=1000",
                    latDiff: 0.03, lngDiff: 0.01,
                    upiId: "sanjhykkumarsivakumar@okicici"
                },
                {
                    name: "Buhari Hotel",
                    description: "Inventors of Chicken 65",
                    address: "Anna Salai, Chennai",
                    cuisine: "Non-Veg",
                    rating: 4.6,
                    image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?q=80&w=1000",
                    latDiff: 0.005, lngDiff: 0.02,
                    upiId: "sanjhykkumarsivakumar@okicici"
                }
            ]
        },
        {
            name: "Bangalore",
            lat: 12.9716,
            lng: 77.5946,
            restaurants: [
                {
                    name: "Rameshwaram Cafe",
                    description: "Standard for deeply satisfying Podi Dosa",
                    address: "Indiranagar, Bangalore",
                    cuisine: "South Indian",
                    rating: 4.9,
                    image: "https://images.unsplash.com/photo-1643653125261-267923485d45?q=80&w=1000",
                    latDiff: 0.01, lngDiff: 0.005
                },
                {
                    name: "Truffles",
                    description: "Famous for Burgers and Cafe food",
                    address: "Koramangala, Bangalore",
                    cuisine: "Continental",
                    rating: 4.5,
                    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000",
                    latDiff: -0.02, lngDiff: 0.01
                },
                {
                    name: "Meghana Foods",
                    description: "The Best Biryani in Bengaluru",
                    address: "Jayanagar, Bangalore",
                    cuisine: "Andhra Style",
                    rating: 4.6,
                    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=1000",
                    latDiff: 0.005, lngDiff: -0.02
                }
            ]
        },
        {
            name: "Delhi",
            lat: 28.7041,
            lng: 77.1025,
            restaurants: [
                {
                    name: "Karim's",
                    description: "Historic Mughlai food in Old Delhi",
                    address: "Jama Masjid, Delhi",
                    cuisine: "Mughlai",
                    rating: 4.7,
                    image: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?q=80&w=1000",
                    latDiff: 0.001, lngDiff: 0.001
                },
                {
                    name: "Bukhara - ITC Maurya",
                    description: "World renowned Dal Bukhara",
                    address: "Chanakyapuri, New Delhi",
                    cuisine: "North Indian",
                    rating: 5.0,
                    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=1000",
                    latDiff: -0.01, lngDiff: 0.01
                }
            ]
        },
        {
            name: "Mumbai",
            lat: 19.0760,
            lng: 72.8777,
            restaurants: [
                {
                    name: "Bademiya",
                    description: "Iconic late night kebabs",
                    address: "Colaba, Mumbai",
                    cuisine: "Street Food",
                    rating: 4.4,
                    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=1000",
                    latDiff: 0.02, lngDiff: -0.01
                },
                {
                    name: "Britannia & Co.",
                    description: "Classic Parsi Berry Pulao",
                    address: "Ballard Estate, Mumbai",
                    cuisine: "Parsi",
                    rating: 4.6,
                    image: "https://images.unsplash.com/photo-1574484284002-952d92456975?q=80&w=1000",
                    latDiff: -0.01, lngDiff: 0.01
                }
            ]
        },
        {
            name: "Hyderabad",
            lat: 17.3850,
            lng: 78.4867,
            restaurants: [
                {
                    name: "Paradise Biryani",
                    description: "World's Favourite Biryani",
                    address: "Secunderabad, Hyderabad",
                    cuisine: "Biryani",
                    rating: 4.5,
                    image: "https://images.unsplash.com/photo-1626804475297-411db86d42da?q=80&w=1000",
                    latDiff: 0.005, lngDiff: 0.005
                },
                {
                    name: "Chutneys",
                    description: "Famous for steaming Guntur Idlis",
                    address: "Banjara Hills, Hyderabad",
                    cuisine: "South Indian",
                    rating: 4.7,
                    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000",
                    latDiff: -0.01, lngDiff: -0.01
                }
            ]
        }
    ]

    for (const city of cities) {
        for (const data of city.restaurants) {
            console.log(`Adding ${data.name} in ${city.name}...`)

            const r = await prisma.restaurant.create({
                data: {
                    name: data.name,
                    description: data.description,
                    address: data.address,
                    cuisine: data.cuisine,
                    rating: data.rating,
                    image: data.image,
                    latitude: city.lat + (data.latDiff || 0),
                    longitude: city.lng + (data.lngDiff || 0),
                    region: "IN",
                    currency: "INR",
                    openTime: "07:00",
                    closeTime: "23:00",
                    upiId: (data as any).upiId || "paytmqr2810050501011576@paytm",
                    menu: {
                        create: [
                            { name: `Special ${data.cuisine} Platter`, price: 350, description: `Chef's special ${data.cuisine} selection`, category: "Special", isVeg: true, image: data.image },
                            { name: "Masala Dosa", price: 120, description: "Crispy dosa with potato filling", category: "Tiffin", isVeg: true },
                            { name: "Chicken Biryani", price: 280, description: "Aromatic basmati rice with chicken", category: "Main Course", isVeg: false },
                            { name: "Veg Biryani", price: 220, description: "Loaded with fresh vegetables", category: "Main Course", isVeg: true },
                            { name: "Paneer Butter Masala", price: 240, description: "Rich tomato gravy with paneer cubes", category: "Curry", isVeg: true },
                            { name: "Garlic Naan", price: 60, description: "Tandoor baked bread with garlic", category: "Bread", isVeg: true },
                            { name: "Gulab Jamun", price: 80, description: "Sweet milk dumplings in syrup", category: "Dessert", isVeg: true },
                            { name: "Fresh Lime Soda", price: 60, description: "Refreshing served sweet or salt", category: "Beverage", isVeg: true },
                        ]
                    }
                } as any
            })
        }
    }

    console.log("✅ Seeding Completed!")
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
