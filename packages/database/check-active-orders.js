const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const orders = await prisma.order.findMany({
        where: {
            status: { in: ["ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY", "PREPARING", "READY"] }
        },
        include: {
            restaurant: { select: { name: true } },
            deliveryPartner: { select: { name: true, email: true } }
        }
    });
    console.log("Active Orders in DB:");
    console.table(orders.map(o => ({
        id: o.id,
        restaurant: o.restaurant.name,
        status: o.status,
        driver: o.deliveryPartner ? o.deliveryPartner.name : 'Unassigned',
        driverEmail: o.deliveryPartner ? o.deliveryPartner.email : 'N/A'
    })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
