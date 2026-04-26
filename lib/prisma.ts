import { PrismaClient } from "@prisma/client"

const prismaClientSingleton = () => {
    return new PrismaClient()
}

declare global {
    var prismaGlobal_v6: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal_v6 ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal_v6 = prisma
