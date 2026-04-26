
import prisma from "./lib/prisma"

async function main() {
    try {
        console.log("Attempting to query User...")
        const user = await prisma.user.findFirst();
        console.log("User found ID:", user?.id);
        if (user) {
            // @ts-ignore - explicitly ignoring to test runtime existence even if types are stale
            console.log("User latitude:", user.latitude);
            // @ts-ignore
            console.log("User longitude:", user.longitude);
        }
        console.log("Query successful");
    } catch (e) {
        console.error("Prisma Error:", e);
        process.exit(1);
    }
}

main();
