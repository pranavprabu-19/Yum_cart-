import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { OrderManagement } from "@/components/restaurant-admin/order-management"

export const metadata = {
    title: "Orders | Restaurant Partner"
}

export default async function RestaurantOrdersPage({
    searchParams
}: {
    searchParams: Promise<{ status?: string }>
}) {
    const session = await auth()
    const params = await searchParams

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

    const statusFilter = params.status?.toUpperCase()
    const statusWhere =
        statusFilter === "ACTION_REQUIRED"
            ? { in: ["PENDING", "CONFIRMED", "ACCEPTED", "PREPARING"] }
            : statusFilter && statusFilter !== "ALL"
                ? statusFilter
                : undefined
    
    // Fetch orders
    const orders = await prisma.order.findMany({
        where: {
            restaurantId: restaurantAdmin.restaurantId,
            ...(statusWhere ? { status: statusWhere } : {})
        },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
            user: {
                select: { name: true, phone: true, email: true }
            },
            items: {
                include: {
                    menuItem: {
                        select: { name: true, image: true, isVeg: true }
                    }
                }
            },
            deliveryPartner: {
                select: { name: true, phone: true, rating: true }
            }
        }
    })

    // Get order counts by status
    const orderCounts = await prisma.order.groupBy({
        by: ["status"],
        where: { restaurantId: restaurantAdmin.restaurantId },
        _count: true
    })

    const counts = orderCounts.reduce((acc, item) => {
        acc[item.status] = item._count
        return acc
    }, {} as Record<string, number>)

    return (
        <OrderManagement 
            orders={orders.map(order => ({
                id: order.id,
                status: order.status,
                total: order.total,
                subtotal: order.subtotal,
                deliveryFee: order.deliveryFee,
                discount: order.discount,
                createdAt: order.createdAt,
                deliveryAddress: order.deliveryAddress,
                orderNotes: order.orderNotes,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus,
                customer: {
                    name: order.user.name,
                    phone: order.user.phone,
                    email: order.user.email
                },
                items: order.items.map(item => ({
                    id: item.id,
                    name: item.menuItem.name,
                    quantity: item.quantity,
                    price: item.price,
                    image: item.menuItem.image,
                    isVeg: item.menuItem.isVeg
                })),
                deliveryPartner: order.deliveryPartner ? {
                    name: order.deliveryPartner.name,
                    phone: order.deliveryPartner.phone,
                    rating: order.deliveryPartner.rating || undefined
                } : null
            }))}
            counts={counts}
            restaurantName={restaurantAdmin.restaurant.name}
        />
    )
}
