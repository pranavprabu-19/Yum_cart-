import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { MenuEditor } from "@/components/restaurant-admin/menu-editor"

export const metadata = {
    title: "Menu | Restaurant Partner"
}

export default async function RestaurantMenuPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/restaurant-admin/login")
    }

    // Get user's restaurant
    const restaurantAdmin = await prisma.restaurantAdmin.findFirst({
        where: { userId: session.user.id },
        include: { restaurant: true }
    })

    if (!restaurantAdmin) {
        redirect("/restaurant-admin/login")
    }

    // Fetch menu items
    const menuItems = await prisma.menuItem.findMany({
        where: { restaurantId: restaurantAdmin.restaurantId },
        orderBy: [
            { category: "asc" },
            { name: "asc" }
        ]
    })

    // Get unique categories
    const categories = [...new Set(menuItems.map(item => item.category))]

    return (
        <MenuEditor
            items={menuItems.map(item => ({
                id: item.id,
                name: item.name,
                description: item.description,
                price: item.price,
                image: item.image,
                isVeg: item.isVeg,
                isVegan: item.isVegan,
                isJain: item.isJain,
                spiceLevel: item.spiceLevel,
                category: item.category,
                subcategory: item.subcategory,
                tags: item.tags,
                available: item.available,
                preparationTime: item.preparationTime,
                calories: item.calories,
                allergens: item.allergens,
                servingSize: item.servingSize,
                variants: item.variants,
                addons: item.addons
            }))}
            categories={categories}
            restaurantId={restaurantAdmin.restaurantId}
            restaurantName={restaurantAdmin.restaurant.name}
        />
    )
}
