
import prisma from "./lib/prisma"

async function main() {
    try {
        console.log("Fetching a user and restaurant...");
        const user = await prisma.user.findFirst();
        const restaurant = await prisma.restaurant.findFirst();

        if (!user || !restaurant) {
            console.error("User or Restaurant not found. Seed the db.");
            return;
        }

        console.log(`User: ${user.id}, Rest: ${restaurant.id}`);

        console.log("Attempting to create an Order...");
        const order = await prisma.order.create({
            data: {
                userId: user.id,
                restaurantId: restaurant.id,
                total: 100,
                status: "PENDING",
                deliveryAddress: "Test Address",
                deliveryLat: 12.34,
                deliveryLng: 56.78,
                items: {
                    // No items for minimal test, or fetch one
                }
            }
        });

        console.log("Order created successfully:", order.id);
        console.log("Delivery Address:", order.deliveryAddress);
        console.log("Lat/Lng:", order.deliveryLat, order.deliveryLng);

    } catch (e) {
        console.error("FAILED to create order:", e);
    }
}

main();
