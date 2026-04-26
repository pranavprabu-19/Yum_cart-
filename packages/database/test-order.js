const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.order.findMany({
    where: {
      id: {
        endsWith: "jc5v8f"
      }
    },
    include: {
      items: true
    }
  });
  console.log(JSON.stringify(orders, null, 2));
}
main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
