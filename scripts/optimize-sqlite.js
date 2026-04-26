const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('Optimizing SQLite database...');
    try {
        const result = await prisma.$queryRawUnsafe('PRAGMA journal_mode = WAL;');
        console.log('Journal Mode set to:', result);
        console.log('✅ SQLite WAL mode enabled. Concurrency improved.');
    } catch (error) {
        console.error('❌ Failed to enable WAL mode:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
