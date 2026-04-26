import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import { formatPrice } from "@yum-cart/lib"
import { TrendingUp, DollarSign, Utensils, ShoppingBag } from "lucide-react"
import { SpendingChart } from "@/components/dashboard/spending-chart"

export default async function StatsPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            orders: {
                orderBy: { createdAt: 'asc' }, // Order by date for charts
                include: {
                    restaurant: true, // Fetch restaurant for cuisine info
                    items: {
                        include: {
                            menuItem: {
                                include: { restaurant: true }
                            }
                        }
                    }
                }
            }
        }
    })

    if (!user) return null

    // Analytics Logic
    const totalSpent = user.orders.reduce((acc, order) => acc + order.total, 0)
    const totalOrders = user.orders.length
    const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0

    // Spending Chart Data Preparation
    const monthlySpendingMap: Record<string, number> = {}
    const categorySpendingMap: Record<string, number> = {}

    user.orders.forEach(order => {
        // Monthly Spending
        const date = new Date(order.createdAt)
        const month = date.toLocaleString('default', { month: 'short' })
        monthlySpendingMap[month] = (monthlySpendingMap[month] || 0) + order.total

        // Category Spending (Based on Restaurant Cuisine)
        // We use the restaurant cuisine as the category
        const cuisine = order.restaurant?.cuisine || "Other"
        categorySpendingMap[cuisine] = (categorySpendingMap[cuisine] || 0) + order.total
    })

    const monthlySpending = Object.entries(monthlySpendingMap).map(([name, amount]) => ({ name, amount }))
    const categorySpending = Object.entries(categorySpendingMap).map(([name, value]) => ({ name, value }))

    // Frequently Ordered Items Logic
    const itemCounts: Record<string, { count: number, item: any }> = {}

    user.orders.forEach(order => {
        order.items.forEach(orderItem => {
            const id = orderItem.menuItemId
            if (!itemCounts[id]) {
                itemCounts[id] = { count: 0, item: orderItem.menuItem }
            }
            itemCounts[id].count += orderItem.quantity
        })
    })

    const topItems = Object.values(itemCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Statistics</h2>
                <p className="text-gray-500">Insights into your dining habits</p>
            </div>

            {/* Key Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl shadow-sm">
                            <DollarSign className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Spent</p>
                            <h3 className="text-2xl font-bold text-gray-900">{formatPrice(totalSpent)}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-orange-50 text-orange-600 rounded-xl shadow-sm">
                            <ShoppingBag className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Total Orders</p>
                            <h3 className="text-2xl font-bold text-gray-900">{totalOrders}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shadow-sm">
                            <TrendingUp className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Avg. Order Value</p>
                            <h3 className="text-2xl font-bold text-gray-900">{formatPrice(avgOrderValue)}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div>
                <h3 className="font-bold text-gray-900 text-xl mb-4">Spending Analysis</h3>
                <SpendingChart monthlySpending={monthlySpending} categorySpending={categorySpending} />
            </div>

            {/* Most Ordered Items */}
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2 text-xl">
                    <Utensils className="h-5 w-5 text-orange-600" /> Most Frequent Cravings
                </h3>

                {topItems.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No stats available yet. Start ordering!</p>
                ) : (
                    <div className="space-y-6">
                        {topItems.map(({ item, count }, idx) => (
                            <div key={item.id} className="flex items-center gap-4 border-b border-gray-50 last:border-0 pb-4 last:pb-0 hover:bg-gray-50/50 p-2 rounded-lg transition-colors">
                                <div className="font-bold text-gray-300 text-xl w-8">#{idx + 1}</div>
                                <div className="h-16 w-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-gray-200">
                                    {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-900">{item.name}</h4>
                                    <p className="text-sm text-gray-500">{item.restaurant.name}</p>
                                </div>
                                <div className="text-right">
                                    <span className="block font-bold text-orange-600 text-lg">{count}</span>
                                    <span className="text-xs text-gray-400 font-medium">Times Ordered</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
