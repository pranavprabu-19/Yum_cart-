"use server"

import prisma from "@/lib/prisma"

export async function searchRestaurants(query: string) {
    if (!query) return []

    const results = await prisma.restaurant.findMany({
        where: {
            OR: [
                { name: { contains: query } },
                { description: { contains: query } },
                { cuisine: { contains: query } }
            ]
        },
        take: 5
    })
    return results
}

export async function searchMenuItems(query: string) {
    if (!query) return []

    const results = await prisma.menuItem.findMany({
        where: {
            OR: [
                { name: { contains: query } },
                { description: { contains: query } },
                { category: { contains: query } }
            ]
        },
        include: {
            restaurant: true
        },
        take: 5
    })
    return results
}
