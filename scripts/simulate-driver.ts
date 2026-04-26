import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Simple path (e.g., in NY) - roughly 1km
const path = [
    { lat: 40.7128, lng: -74.0060 },
    { lat: 40.7138, lng: -74.0065 },
    { lat: 40.7148, lng: -74.0070 },
    { lat: 40.7158, lng: -74.0075 },
    { lat: 40.7168, lng: -74.0080 },
    { lat: 40.7178, lng: -74.0085 },
    { lat: 40.7188, lng: -74.0090 },
    { lat: 40.7198, lng: -74.0095 },
];

async function main() {
    let orderId = process.argv[2];

    if (!orderId) {
        console.error("Please provide an Order ID. Usage: npx tsx scripts/simulate-driver.ts <ORDER_ID>");
        process.exit(1);
    }

    // Support searching by last 6 chars (e.g. #kaydfi)
    if (orderId.startsWith("#")) orderId = orderId.substring(1);

    let order;
    if (orderId.length < 10) {
        // Assume it's a short code, find the full order
        console.log(`Searching for order ending with: ${orderId}...`);
        const possibleOrder = await prisma.order.findFirst({
            where: {
                id: { endsWith: orderId }
            },
            include: { deliveryPartner: true }
        });
        order = possibleOrder;
    } else {
        order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { deliveryPartner: true }
        });
    }

    if (!order) {
        console.error(`Order not found for ID: ${orderId}`);
        process.exit(1);
    }

    // Update orderId to the full found ID
    orderId = order.id;
    console.log(`Found full Order ID: ${orderId}`);

    let driverId = order.deliveryPartnerId;

    if (!driverId) {
        console.log("No driver assigned. Auto-assigning a driver for simulation...");
        const driver = await prisma.deliveryPartner.findFirst();
        if (!driver) {
            console.error("No drivers found in system to assign.");
            process.exit(1);
        }

        await prisma.order.update({
            where: { id: orderId },
            data: { deliveryPartnerId: driver.id, status: "OUT_FOR_DELIVERY" }
        });

        driverId = driver.id; // Correctly assign the string ID
        console.log(`Auto-assigned Driver: ${driver.name} (${driverId})`);
    }

    console.log(`Driver ID: ${driverId}`);

    for (let i = 0; i < path.length; i++) {
        const point = path[i];
        console.log(`Moving to [${i + 1}/${path.length}]: ${point.lat}, ${point.lng}`);

        await prisma.deliveryPartner.update({
            where: { id: driverId },
            data: {
                currentLat: point.lat,
                currentLng: point.lng
            }
        });

        // Wait 3 seconds before next move
        await new Promise(resolve => setTimeout(resolve, 3000));
    }

    console.log("Simulation complete. Driver arrived.");
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
