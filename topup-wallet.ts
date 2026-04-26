
import prisma from "./lib/prisma-fresh"

async function main() {
    const user = await prisma.user.findFirst();
    if (!user) {
        console.log("No user found");
        return;
    }
    console.log(`User: ${user.name} (${user.email})`);
    console.log(`Wallet Balance: ${user.walletBalance}`);

    // Top up if low
    if (user.walletBalance < 1000) {
        console.log("Topping up wallet...");
        await prisma.user.update({
            where: { id: user.id },
            data: { walletBalance: 5000 }
        });
        console.log("New Balance: 5000");
    }
}

main();
