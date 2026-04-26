import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { ReportsViewer } from "@/components/restaurant-admin/reports-viewer"

export const metadata = {
    title: "Reports | Restaurant Partner"
}

export default async function RestaurantReportsPage() {
    const session = await auth()

    if (!session?.user) {
        redirect("/restaurant-admin/login")
    }

    // Get user basic info
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, role: true }
    })

    if (!user) {
        redirect("/restaurant-admin/login")
    }

    // Get restaurant admin relations
    const prismaAny = prisma as any
    const restaurantAdmins = prismaAny.restaurantAdmin
        ? await prismaAny.restaurantAdmin.findMany({
            where: { userId: user.id },
            include: { restaurant: true }
        })
        : []

    if (user.role !== "RESTAURANT_ADMIN" && restaurantAdmins.length === 0) {
        redirect("/restaurant-admin/login")
    }

    if (restaurantAdmins.length === 0) {
        redirect("/restaurant-admin/onboarding")
    }

    const restaurantAdmin = restaurantAdmins[0]
    const restaurant = restaurantAdmin.restaurant

    // Fetch orders for reports
    const orders = await (prisma.order.findMany as any)({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        include: {
            user: { select: { name: true, phone: true, email: true } },
            items: {
                include: { menuItem: { select: { name: true, category: true, price: true } } }
            },
            invoice: true
        }
    })

    // Fetch invoices
    const invoices = await prisma.invoice.findMany({
        where: {
            order: {
                restaurantId: restaurant.id
            }
        },
        orderBy: { createdAt: "desc" },
        include: {
            order: {
                select: { id: true, createdAt: true, status: true }
            }
        }
    })

    return (
        <ReportsViewer 
            restaurantName={restaurant.name}
            restaurantId={restaurant.id}
            orders={orders}
            invoices={invoices}
        />
    )
}
