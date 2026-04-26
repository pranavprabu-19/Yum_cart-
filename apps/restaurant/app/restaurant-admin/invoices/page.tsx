import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { InvoiceManagement } from "@/components/restaurant-admin/invoice-management"

export const metadata = {
    title: "Invoices | Restaurant Partner"
}

// Type for order with relations
interface OrderWithRelations {
    id: string
    status: string
    total: number
    subtotal: number
    cgst: number
    sgst: number
    igst: number
    deliveryFee: number
    packagingFee: number
    discount: number
    paymentMethod: string
    paymentStatus: string
    createdAt: Date
    deliveryAddress: string | null
    user: {
        name: string
        phone: string | null
        email: string
        address: string | null
    }
    items: Array<{
        quantity: number
        price: number
        menuItem: {
            name: string
            price: number
        }
    }>
    invoice: {
        invoiceNumber: string
    } | null
}

export default async function InvoicesPage() {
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

    // Fetch orders with invoice data for this restaurant
    const orders = await (prisma.order.findMany as any)({
        where: { restaurantId: restaurant.id },
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
            user: {
                select: { name: true, phone: true, email: true, address: true }
            },
            items: {
                include: {
                    menuItem: { select: { name: true, price: true } }
                }
            },
            invoice: true
        }
    }) as OrderWithRelations[]

    // Calculate statistics
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const monthlyOrders = orders.filter((o: OrderWithRelations) =>
        new Date(o.createdAt) >= startOfMonth &&
        ["DELIVERED", "COMPLETED"].includes(o.status)
    )

    const totalRevenue = monthlyOrders.reduce((sum: number, o: OrderWithRelations) => sum + o.total, 0)
    const totalTax = monthlyOrders.reduce((sum: number, o: OrderWithRelations) => sum + (o.cgst || 0) + (o.sgst || 0) + (o.igst || 0), 0)
    const invoicedCount = orders.filter((o: OrderWithRelations) => o.invoice).length
    const pendingPayments = orders.filter((o: OrderWithRelations) => o.paymentStatus === "PENDING" && ["DELIVERED", "COMPLETED"].includes(o.status))

    const stats = {
        totalRevenue,
        totalTax,
        invoicedCount,
        pendingPaymentsCount: pendingPayments.length,
        pendingPaymentsAmount: pendingPayments.reduce((sum: number, o: OrderWithRelations) => sum + o.total, 0)
    }

    // Transform orders for the component
    const ordersData = orders.map((order: OrderWithRelations) => ({
        id: order.id,
        status: order.status,
        total: order.total,
        subtotal: order.subtotal || order.total - (order.cgst || 0) - (order.sgst || 0) - (order.deliveryFee || 0),
        cgst: order.cgst || 0,
        sgst: order.sgst || 0,
        igst: order.igst || 0,
        deliveryFee: order.deliveryFee || 0,
        packagingFee: order.packagingFee || 0,
        discount: order.discount || 0,
        paymentMethod: order.paymentMethod || "COD",
        paymentStatus: order.paymentStatus || "PENDING",
        createdAt: order.createdAt.toISOString(),
        customer: {
            name: order.user.name,
            phone: order.user.phone,
            email: order.user.email,
            address: order.deliveryAddress || order.user.address || ""
        },
        items: order.items.map((item: { menuItem: { name: string }; quantity: number; price: number }) => ({
            name: item.menuItem.name,
            quantity: item.quantity,
            price: item.price
        })),
        hasInvoice: !!order.invoice,
        invoiceNumber: order.invoice?.invoiceNumber || null
    }))

    const restaurantData = {
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address,
        phone: restaurant.phone,
        gstin: restaurant.gstin,
        fssaiLicense: restaurant.fssaiLicense,
        upiId: restaurant.upiId
    }

    return (
        <InvoiceManagement
            orders={ordersData}
            restaurant={restaurantData}
            stats={stats}
        />
    )
}
