const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const users = await prisma.user.findMany({
            select: { email: true, role: true, name: true }
        });
        console.log("Current Users in DB:", JSON.stringify(users, null, 2));

        const deliveryPartners = await prisma.deliveryPartner.findMany({
            select: { email: true, status: true, isVerified: true }
        });
        console.log("Current Drivers in DB:", JSON.stringify(deliveryPartners, null, 2));

    } catch (e) {
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
