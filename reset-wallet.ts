
import prisma from "./lib/prisma-fresh"

async function main() {
    const user = await prisma.user.findFirst();
    if (!user) {
        console.log("No user found");
        return;
    }
    console.log(`User: ${user.name} (${user.email})`);

    console.log("Resetting wallet to 0...");
    await prisma.user.update({
        where: { id: user.id },
        data: { walletBalance: 0 }
    });
    console.log("Wallet Balance Reset to 0.");
}

main();
