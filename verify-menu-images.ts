
import prisma from "./lib/prisma-fresh"

async function main() {
    const restaurant = await prisma.restaurant.findFirst({
        where: { name: "Madurai Mess" },
        include: { menu: true }
    });

    if (restaurant) {
        console.log("Restaurant found:", restaurant.name);
        restaurant.menu.forEach(item => {
            console.log(`- ${item.name}: ${item.image}`);
        });
    } else {
        console.log("Restaurant Madurai Mess NOT found");
    }
}

main();
