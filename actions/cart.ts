"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"

export async function getCart() {
    const session = await auth()
    if (!session?.user?.email) return null

    // Find the user and their cart
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            cart: {
                include: {
                    items: {
                        include: {
                            menuItem: true
                        }
                    }
                }
            }
        }
    })

    if (!user?.cart) return null

    // Transform to match the frontend CartItem structure
    return user.cart.items.map(item => ({
        ...item.menuItem,
        quantity: item.quantity,
        restaurantId: item.menuItem.restaurantId // Ensure this exists on MenuItem
    }))
}

export async function syncCartToDB(items: any[]) {
    const session = await auth()
    if (!session?.user?.email) return

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { cart: true }
    })

    if (!user) return

    // 1. Create cart if it doesn't exist
    let cartId = user.cart?.id
    if (!cartId) {
        const newCart = await prisma.cart.create({
            data: { userId: user.id }
        })
        cartId = newCart.id
    }

    // 2. Clear existing DB items (Simple overwritten strategy)
    await prisma.cartItem.deleteMany({
        where: { cartId }
    })

    // 3. Insert specific items
    if (items.length > 0) {
        // Prisma createMany doesn't support nested relations easily in SQLite sometimes if not careful,
        // but simple scalar fields work fine.
        await prisma.cartItem.createMany({
            data: items.map(item => ({
                cartId: cartId!,
                menuItemId: item.id,
                quantity: item.quantity
            }))
        })
    }
}
