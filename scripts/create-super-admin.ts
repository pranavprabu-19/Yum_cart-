
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
    console.log("Creating super admin...")

    const email = "admin@yumcart.com"
    const password = "password"

    // Check if admin exists
    const existing = await prisma.user.findUnique({
        where: { email }
    })

    if (existing) {
        if (existing.role !== "ADMIN") {
            await prisma.user.update({
                where: { id: existing.id },
                data: { role: "ADMIN" }
            })
            console.log(`Updated existing user ${email} to ADMIN role`)
        } else {
            console.log(`Admin already exists: ${email}`)
        }
    } else {
        const hashedPassword = await bcrypt.hash(password, 10)
        await prisma.user.create({
            data: {
                name: "Super Admin",
                email,
                password: hashedPassword,
                role: "ADMIN",
                phone: "0000000000"
            }
        })
        console.log(`✅ Created super admin: ${email} / ${password}`)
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
