const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password', 10);

    // 1. Ensure Standard User: test@yumcart.com
    console.log("Fixing User: test@yumcart.com...");
    await prisma.user.upsert({
        where: { email: 'test@yumcart.com' },
        update: { password, role: 'USER' },
        create: {
            email: 'test@yumcart.com',
            name: 'Test Customer',
            password,
            role: 'USER',
            walletBalance: 1000
        }
    });

    // 2. Ensure Admin: admin@yumcart.com
    console.log("Fixing Admin: admin@yumcart.com...");
    await prisma.user.upsert({
        where: { email: 'admin@yumcart.com' },
        update: { password, role: 'ADMIN' },
        create: {
            email: 'admin@yumcart.com',
            name: 'Super Admin',
            password,
            role: 'ADMIN',
            walletBalance: 5000
        }
    });

    // 3. Ensure Driver: driver@yumcart.com (Needs User AND DeliveryPartner)
    console.log("Fixing Driver: driver@yumcart.com...");

    // 3a. User Record
    await prisma.user.upsert({
        where: { email: 'driver@yumcart.com' },
        update: { password, role: 'DRIVER' },
        create: {
            email: 'driver@yumcart.com',
            name: 'Test Driver',
            password,
            role: 'DRIVER'
        }
    });

    // 3b. DeliveryPartner Record
    await prisma.deliveryPartner.upsert({
        where: { email: 'driver@yumcart.com' },
        update: { status: 'AVAILABLE', isVerified: true },
        create: {
            email: 'driver@yumcart.com',
            name: 'Test Driver',
            password, // Legacy/Backup
            phone: '9999988888',
            status: 'AVAILABLE',
            isVerified: true
        }
    });

    // 4. Ensure Restaurant Admin: anjappar@admin.com
    console.log("Fixing Restaurant Admin: anjappar@admin.com...");
    await prisma.user.upsert({
        where: { email: 'anjappar@admin.com' },
        update: { password, role: 'RESTAURANT_ADMIN' },
        create: {
            email: 'anjappar@admin.com',
            name: 'Anjappar Owner',
            password,
            role: 'RESTAURANT_ADMIN'
        }
    });

    console.log("✅ Credentials fixed! Password for all is 'password'");
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
