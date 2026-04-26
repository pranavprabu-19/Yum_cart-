// Script to make a user an admin
// Run with: npx ts-node --skip-project scripts/make-admin.ts <email>

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function makeAdmin(email: string) {
    try {
        const user = await prisma.user.update({
            where: { email },
            data: { role: 'ADMIN' }
        })
        
        console.log(`✅ Successfully made ${user.name} (${user.email}) an admin!`)
    } catch (error: any) {
        if (error.code === 'P2025') {
            console.error(`❌ User with email "${email}" not found`)
        } else {
            console.error('❌ Error:', error.message)
        }
    } finally {
        await prisma.$disconnect()
    }
}

const email = process.argv[2]

if (!email) {
    console.log('Usage: npx ts-node --skip-project scripts/make-admin.ts <email>')
    process.exit(1)
}

makeAdmin(email)
