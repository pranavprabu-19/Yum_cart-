import { auth } from "@yum-cart/auth"
import { redirect } from "next/navigation"
import prisma from "@yum-cart/database"
import { RestaurantSettingsForm } from "@/components/restaurant-admin/settings-form"

export const metadata = {
    title: "Settings | Restaurant Partner"
}

export default async function RestaurantSettingsPage() {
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

    // Format restaurant data for settings form
    const restaurantData = {
        id: restaurant.id,
        // Basic Info
        name: restaurant.name,
        description: restaurant.description || "",
        phone: restaurant.phone || "",
        email: restaurant.email || "",
        website: restaurant.website || "",
        // Address
        address: restaurant.address,
        addressLine2: restaurant.addressLine2 || "",
        city: restaurant.city || "",
        state: restaurant.state || "",
        pincode: restaurant.pincode || "",
        country: restaurant.country || "India",
        // Legal & Tax
        gstin: restaurant.gstin || "",
        panNumber: restaurant.panNumber || "",
        fssaiLicense: restaurant.fssaiLicense || "",
        // Payment
        upiId: restaurant.upiId || "",
        bankAccountName: restaurant.bankAccountName || "",
        bankAccountNo: restaurant.bankAccountNo || "",
        bankName: restaurant.bankName || "",
        bankIfsc: restaurant.bankIfsc || "",
        bankBranch: restaurant.bankBranch || "",
        // Operations
        openTime: restaurant.openTime || "09:00",
        closeTime: restaurant.closeTime || "22:00",
        workingDays: restaurant.workingDays || "Mon,Tue,Wed,Thu,Fri,Sat,Sun",
        isOpen: restaurant.isOpen,
        autoAcceptOrders: restaurant.autoAcceptOrders,
        avgPrepTime: restaurant.avgPrepTime || 30,
        minOrderAmount: restaurant.minOrderAmount || 100,
        maxOrderAmount: restaurant.maxOrderAmount || null,
        deliveryRadius: restaurant.deliveryRadius || 10,
        // Business
        cuisine: restaurant.cuisine || "",
        restaurantType: restaurant.restaurantType || "RESTAURANT",
        hasDineIn: restaurant.hasDineIn,
        hasTakeaway: restaurant.hasTakeaway,
        hasDelivery: restaurant.hasDelivery,
        // Status
        status: restaurant.status || "PENDING"
    }

    return (
        <RestaurantSettingsForm restaurant={restaurantData} />
    )
}
