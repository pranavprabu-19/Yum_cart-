"use server"

import prisma from "@yum-cart/database"

export async function searchRestaurants(query: string) {
    if (!query) return []
    // Mock or real implementation
    // For now returning empty array to fix build
    return []
}

export async function searchMenuItems(query: string) {
    if (!query) return []
    return []
}
