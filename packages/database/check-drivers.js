const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const drivers = await prisma.deliveryPartner.findMany({
        select: { id: true, name: true, email: true, status: true, isVerified: true }
    });
    console.log("Drivers in DB:");
    console.table(drivers);
}

main().catch(console.error).finally(() => prisma.$disconnect());
