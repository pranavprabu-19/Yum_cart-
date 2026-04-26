"use server"

import prisma from "@/lib/prisma"

export async function getRestaurantById(id: string) {
    if (!id) return null
    return await prisma.restaurant.findUnique({
        where: { id }
    })
}
