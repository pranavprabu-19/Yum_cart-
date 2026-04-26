import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import Link from "next/link"
import { redirect } from "next/navigation"
import { formatPrice } from "@yum-cart/lib"
import { Clock, ChevronRight, Crown, Sparkles, Shield, Store, Bike } from "lucide-react"
import BiometricSettings from "@/components/profile/biometric-settings"

export default async function ProfileOverview() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            orders: {
                take: 3,
                orderBy: { createdAt: 'desc' },
                include: { restaurant: true }
            },
            premiumSubscription: true
        }
    })

    if (!user) return null

    const totalSpent = user.orders.reduce((acc, order) => acc + order.total, 0) // Limit calculation to recent for visual, but stats page has full

    const isPremium = user.premiumSubscription?.status === "ACTIVE" &&
        new Date(user.premiumSubscription.endDate) > new Date()
    const restaurantPortalUrl = process.env.NEXT_PUBLIC_RESTAURANT_PORTAL_URL || "/restaurant-admin"

    return (
        <div className="space-y-8">
            {/* Premium Status Banner */}
            {!isPremium && (
                <div className="bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl p-6 text-white relative overflow-hidden">
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Crown className="h-6 w-6" />
                                <span className="text-xl font-bold">Upgrade to Premium</span>
                            </div>
                            <p className="text-orange-50 mb-4">Get free delivery, priority service, exclusive deals, and 2x loyalty points</p>
                            <Link href="/profile/premium" className="inline-block px-6 py-3 bg-white text-orange-600 rounded-lg font-bold hover:bg-orange-50 transition-colors">
                                Learn More
                            </Link>
                        </div>
                        <div className="hidden sm:block">
                            <Sparkles className="h-16 w-16 sm:h-24 sm:w-24 text-white/20" />
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Quick Stats */}
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white text-center md:text-left relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-orange-100 mb-1 font-medium">Lifetime Spending</p>
                        <h2 className="text-3xl font-bold mb-4">{formatPrice(totalSpent)}</h2>
                        <Link href="/profile/stats" className="inline-block px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-bold backdrop-blur-sm transition-colors">
                            View Full Stats
                        </Link>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-gray-500 font-medium">Wallet Balance</p>
                            {isPremium && (
                                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                    <Crown className="h-3 w-3" />
                                    Premium
                                </span>
                            )}
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900">{formatPrice(user.walletBalance || 0)}</h2>
                        {user.loyaltyPoints > 0 && (
                            <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                                <Sparkles className="h-4 w-4 text-orange-500" />
                                {user.loyaltyPoints.toFixed(0)} Loyalty Points
                            </p>
                        )}
                    </div>
                    <div className="flex justify-between items-end mt-4">
                        <Link href="/profile/wallet" className="text-orange-600 text-sm font-bold hover:underline flex items-center gap-1">
                            Manage Wallet <ChevronRight className="h-4 w-4" />
                        </Link>
                        {isPremium && (
                            <Link href="/profile/premium" className="text-orange-600 text-sm font-bold hover:underline flex items-center gap-1">
                                Premium <ChevronRight className="h-4 w-4" />
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Security Settings */}
            <div className="space-y-4">
                <h3 className="font-bold text-gray-900 text-lg">Security & Login</h3>
                <BiometricSettings />
            </div>

            {/* Recent Orders Preview */}
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-gray-900 text-lg">Recent Orders</h3>
                    <Link href="/profile/orders" className="text-orange-600 text-sm font-bold hover:underline">
                        View All
                    </Link>
                </div>

                <div className="space-y-4">
                    {user.orders.length === 0 ? (
                        <div className="bg-white p-6 rounded-xl border border-gray-100 text-center text-gray-500">
                            No recent activity.
                        </div>
                    ) : user.orders.map(order => (
                        <div key={order.id} className="bg-white p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-gray-50 rounded-lg text-gray-400">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900">{order.restaurant.name}</h4>
                                    <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="block font-bold text-gray-900">{formatPrice(order.total)}</span>
                                <span className={`text-xs font-bold ${order.status === "DELIVERED" ? "text-green-600" : "text-orange-600"}`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>


            {/* Role-Based Portal Access */}
            {(user?.role === "ADMIN" || user?.role === "RESTAURANT_ADMIN" || user?.role === "RIDER") && (
                <div className="space-y-4">
                    <h3 className="font-bold text-gray-900 text-lg">Your Portals</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {user.role === "ADMIN" && (
                            <Link
                                href="/admin"
                                className="group relative bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white hover:shadow-xl transition-all duration-200 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
                                <div className="relative z-10">
                                    <Shield className="h-8 w-8 mb-3 group-hover:scale-110 transition-transform" />
                                    <h4 className="text-xl font-bold mb-2">Admin Portal</h4>
                                    <p className="text-purple-100 text-sm">Manage platform settings, users, and restaurants</p>
                                    <ChevronRight className="h-5 w-5 mt-3 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        )}

                        {user.role === "RESTAURANT_ADMIN" && (
                            <a
                                href={restaurantPortalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white hover:shadow-xl transition-all duration-200 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
                                <div className="relative z-10">
                                    <Store className="h-8 w-8 mb-3 group-hover:scale-110 transition-transform" />
                                    <h4 className="text-xl font-bold mb-2">Restaurant Portal</h4>
                                    <p className="text-orange-100 text-sm">Manage your restaurant menu, orders, and analytics</p>
                                    <ChevronRight className="h-5 w-5 mt-3 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                </div>
                            </a>
                        )}

                        {user.role === "RIDER" && (
                            <Link
                                href="/driver"
                                className="group relative bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white hover:shadow-xl transition-all duration-200 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
                                <div className="relative z-10">
                                    <Bike className="h-8 w-8 mb-3 group-hover:scale-110 transition-transform" />
                                    <h4 className="text-xl font-bold mb-2">Driver Portal</h4>
                                    <p className="text-blue-100 text-sm">Manage deliveries and track your earnings</p>
                                    <ChevronRight className="h-5 w-5 mt-3 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        )}
                    </div>
                </div>
            )}

            {/* Admin Tools (Visible to all for Dev/Testing) */}
            {user?.role === "ADMIN" && (
                <div className="bg-gray-900 rounded-xl p-6 text-white">
                    <h3 className="text-xl font-bold mb-4">Admin Controls (Dev Mode)</h3>
                    <div className="flex gap-4">
                        <Link href="/debug/restaurants" className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-bold border border-gray-700 transition-colors">
                            🥗 Restaurant Data Verification
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}
