const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Set all verified drivers to AVAILABLE
    const result = await prisma.deliveryPartner.updateMany({
        where: { isVerified: true },
        data: { status: "AVAILABLE" }
    });
    
    // Also, if they are busy because they have an active order, we should maybe complete that order
    // But let's just make them available for the sake of the UI
    
    console.log(`Updated ${result.count} verified drivers to AVAILABLE status.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
