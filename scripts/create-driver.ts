
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
    console.log("Creating default driver...")

    // Check if driver exists
    const existing = await prisma.deliveryPartner.findUnique({
        where: { email: "driver@yumcart.com" }
    })

    if (existing) {
        console.log("Driver already exists: driver@yumcart.com")
        return
    }

    try {
        await prisma.deliveryPartner.create({
            data: {
                name: "Test Driver",
                email: "driver@yumcart.com",
                password: "password", // Plain text as per other seed files (simplified for dev)
                phone: "9999999999",
                status: "AVAILABLE", // Default to available
                isVerified: true     // Auto verify so they can access dashboard immediately
            }
        })
        console.log("✅ Created driver: driver@yumcart.com / password")
    } catch (e) {
        console.error("Error creating driver:", e)
    }
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
