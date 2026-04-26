#!/usr/bin/env node

/**
 * Quick script to check if users exist in the database
 * Run: node scripts/check-users.js
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function checkUsers() {
    try {
        console.log('\n🔍 Checking database for users...\n')
        
        const users = await prisma.user.findMany({
            select: {
                email: true,
                name: true,
                role: true,
                walletBalance: true
            }
        })

        if (users.length === 0) {
            console.log('❌ No users found in database!\n')
            console.log('💡 Run this command to seed the database:')
            console.log('   npx prisma db seed\n')
            process.exit(1)
        }

        console.log(`✅ Found ${users.length} user(s):\n`)
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        
        users.forEach((user, index) => {
            console.log(`\n${index + 1}. ${user.name}`)
            console.log(`   Email: ${user.email}`)
            console.log(`   Role: ${user.role}`)
            console.log(`   Wallet: ₹${user.walletBalance || 0}`)
            console.log(`   Password: password (default)`)
        })

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('\n📱 Ready to login on mobile!')
        console.log('   Use any email above with password: password\n')
        
    } catch (error) {
        console.error('❌ Error checking users:', error.message)
        console.log('\n💡 Make sure you have:')
        console.log('   1. Created .env file with DATABASE_URL')
        console.log('   2. Run: npx prisma generate')
        console.log('   3. Run: npx prisma db push (or migrate)')
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

checkUsers()
