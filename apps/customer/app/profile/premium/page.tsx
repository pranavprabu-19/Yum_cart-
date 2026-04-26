import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { redirect } from "next/navigation"
import PremiumMembershipClient from "../../../components/premium/premium-membership-client"
import { Crown, Sparkles } from "lucide-react"

export default async function PremiumPage() {
    const session = await auth()
    if (!session?.user?.email) redirect("/login")

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            premiumSubscription: true
        }
    })

    if (!user) return null

    const isPremium = user.premiumSubscription?.status === "ACTIVE" &&
        new Date(user.premiumSubscription.endDate) > new Date()

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center mb-4">
                        <div className="relative">
                            <Crown className="h-12 w-12 text-yellow-500" />
                            <Sparkles className="h-6 w-6 text-orange-500 absolute -top-1 -right-1 animate-pulse" />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
                        YumCart <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-yellow-600">Premium</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Elevate your food delivery experience with exclusive benefits, priority service, and unlimited perks
                    </p>
                </div>

                {/* Premium Status Card */}
                {isPremium && (
                    <div className="bg-gradient-to-r from-orange-600 to-yellow-600 rounded-2xl p-6 mb-8 text-white shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Crown className="h-6 w-6" />
                                    <span className="font-bold text-lg">Active Premium Member</span>
                                </div>
                                <p className="text-orange-50">
                                    Valid until {new Date(user.premiumSubscription!.endDate).toLocaleDateString()}
                                </p>
                                {user.premiumSubscription!.plan === "YEARLY" && (
                                    <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                                        Best Value Plan
                                    </span>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-orange-100 mb-1">Loyalty Points</p>
                                <p className="text-3xl font-bold">{user.loyaltyPoints?.toFixed(0) || 0}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Premium Features Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {[
                        {
                            icon: "🚚",
                            title: "Free Delivery",
                            description: "Unlimited free deliveries on all orders above ₹100",
                            premium: true
                        },
                        {
                            icon: "⚡",
                            title: "Priority Delivery",
                            description: "Get your orders delivered 30% faster with priority queue",
                            premium: true
                        },
                        {
                            icon: "🎁",
                            title: "Exclusive Deals",
                            description: "Access to premium restaurant partners and special offers",
                            premium: true
                        },
                        {
                            icon: "🤖",
                            title: "Advanced AI Assistant",
                            description: "Personalized meal recommendations and nutrition tracking",
                            premium: true
                        },
                        {
                            icon: "📅",
                            title: "Scheduled Orders",
                            description: "Plan and schedule your meals in advance",
                            premium: true
                        },
                        {
                            icon: "💎",
                            title: "No Surge Pricing",
                            description: "Fixed prices even during peak hours",
                            premium: true
                        },
                        {
                            icon: "⭐",
                            title: "Loyalty Rewards",
                            description: "Earn 2x points on every order and redeem for discounts",
                            premium: true
                        },
                        {
                            icon: "🍽️",
                            title: "Meal Plans",
                            description: "Custom weekly meal plans with automatic ordering",
                            premium: true
                        },
                        {
                            icon: "🎯",
                            title: "Priority Support",
                            description: "24/7 dedicated customer support with instant response",
                            premium: true
                        }
                    ].map((feature, idx) => (
                        <div
                            key={idx}
                            className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all hover:-translate-y-1"
                        >
                            <div className="text-4xl mb-4">{feature.icon}</div>
                            <h3 className="font-bold text-lg text-gray-900 mb-2">{feature.title}</h3>
                            <p className="text-gray-600 text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>

                {/* Pricing Plans */}
                <PremiumMembershipClient
                    isPremium={isPremium}
                    currentPlan={user.premiumSubscription?.plan}
                    subscriptionEndDate={user.premiumSubscription?.endDate}
                    loyaltyPoints={user.loyaltyPoints || 0}
                />
            </div>
        </div>
    )
}