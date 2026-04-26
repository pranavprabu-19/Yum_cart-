"use server"

import prisma from "@yum-cart/database"

export async function getRestaurantById(id: string) {
    if (!id) return null
    return await prisma.restaurant.findUnique({
        where: { id }
    })
}
