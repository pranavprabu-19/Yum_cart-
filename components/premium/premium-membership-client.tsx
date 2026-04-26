"use client"

import { useState } from "react"
import { Crown, Check, Sparkles, Zap, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"
import { subscribeToPremium, cancelPremiumSubscription } from "@/actions/premium"

interface PremiumMembershipClientProps {
    isPremium: boolean
    currentPlan?: string | null
    subscriptionEndDate?: Date | null
    loyaltyPoints: number
}

export default function PremiumMembershipClient({
    isPremium,
    currentPlan,
    subscriptionEndDate,
    loyaltyPoints
}: PremiumMembershipClientProps) {
    const [selectedPlan, setSelectedPlan] = useState<"MONTHLY" | "YEARLY">("MONTHLY")
    const [isLoading, setIsLoading] = useState(false)

    const plans = {
        MONTHLY: {
            name: "Monthly",
            price: 299,
            period: "month",
            savings: null,
            features: [
                "Free delivery on orders above ₹100",
                "Priority delivery (30% faster)",
                "Exclusive deals & discounts",
                "Advanced AI meal recommendations",
                "Scheduled orders",
                "No surge pricing",
                "2x loyalty points",
                "Priority customer support"
            ]
        },
        YEARLY: {
            name: "Yearly",
            price: 2999,
            period: "year",
            savings: "Save ₹597 (17% off)",
            features: [
                "Everything in Monthly",
                "Meal plan subscriptions",
                "Family account (up to 5 members)",
                "Premium restaurant access",
                "Early access to new features",
                "Birthday surprise delivery",
                "Personal nutritionist consultation",
                "3x loyalty points"
            ]
        }
    }

    const handleSubscribe = async (plan: "MONTHLY" | "YEARLY") => {
        setIsLoading(true)
        try {
            await subscribeToPremium(plan)
            // Refresh the page to show updated status
            window.location.reload()
        } catch (error) {
            console.error("Subscription error:", error)
            alert("Failed to subscribe. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleCancel = async () => {
        if (!confirm("Are you sure you want to cancel your premium subscription? You'll lose access to premium features at the end of your billing period.")) {
            return
        }
        setIsLoading(true)
        try {
            await cancelPremiumSubscription()
            window.location.reload()
        } catch (error) {
            console.error("Cancellation error:", error)
            alert("Failed to cancel subscription. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    if (isPremium) {
        return (
            <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Manage Your Premium Subscription</h2>
                    <p className="text-gray-600">You're currently on the {currentPlan?.toLowerCase() || "monthly"} plan</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                    {/* Current Plan Details */}
                    <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-6 border-2 border-orange-200">
                        <div className="flex items-center gap-2 mb-4">
                            <Crown className="h-5 w-5 text-orange-600" />
                            <span className="font-bold text-lg">Current Plan</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-900 mb-2">
                            {formatPrice(currentPlan === "YEARLY" ? 2999 : 299)}
                            <span className="text-lg text-gray-600 font-normal">
                                /{currentPlan === "YEARLY" ? "year" : "month"}
                            </span>
                        </p>
                        {subscriptionEndDate && (
                            <p className="text-sm text-gray-600 mb-4">
                                Renews on {new Date(subscriptionEndDate).toLocaleDateString()}
                            </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                            <Sparkles className="h-4 w-4 text-orange-500" />
                            <span>Loyalty Points: <strong>{loyaltyPoints}</strong></span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col justify-center gap-4">
                        <Button
                            onClick={handleCancel}
                            disabled={isLoading}
                            variant="outline"
                            className="w-full border-red-300 text-red-600 hover:bg-red-50"
                        >
                            Cancel Subscription
                        </Button>
                        <p className="text-xs text-gray-500 text-center">
                            You'll continue to have access until {subscriptionEndDate ? new Date(subscriptionEndDate).toLocaleDateString() : "your billing period ends"}
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-xl">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Plan</h2>
                <p className="text-gray-600">Select the perfect plan for your food journey</p>
            </div>

            {/* Plan Toggle */}
            <div className="flex justify-center mb-8">
                <div className="inline-flex bg-gray-100 rounded-lg p-1">
                    <button
                        onClick={() => setSelectedPlan("MONTHLY")}
                        className={`px-6 py-2 rounded-md font-medium transition-all ${
                            selectedPlan === "MONTHLY"
                                ? "bg-white text-orange-600 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setSelectedPlan("YEARLY")}
                        className={`px-6 py-2 rounded-md font-medium transition-all relative ${
                            selectedPlan === "YEARLY"
                                ? "bg-white text-orange-600 shadow-sm"
                                : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        Yearly
                        {selectedPlan === "YEARLY" && (
                            <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-xs px-2 py-0.5 rounded-full">
                                Best Value
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* Selected Plan Card */}
            <div className="max-w-2xl mx-auto">
                <div className="bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl p-8 text-white relative overflow-hidden">
                    {selectedPlan === "YEARLY" && (
                        <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold">
                            {plans.YEARLY.savings}
                        </div>
                    )}
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <Crown className="h-6 w-6" />
                            <span className="text-lg font-medium">Premium {plans[selectedPlan].name}</span>
                        </div>
                        <div className="mb-6">
                            <span className="text-5xl font-bold">{formatPrice(plans[selectedPlan].price)}</span>
                            <span className="text-orange-100 ml-2">/{plans[selectedPlan].period}</span>
                        </div>

                        <ul className="space-y-3 mb-8">
                            {plans[selectedPlan].features.map((feature, idx) => (
                                <li key={idx} className="flex items-start gap-3">
                                    <Check className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <Button
                            onClick={() => handleSubscribe(selectedPlan)}
                            disabled={isLoading}
                            className="w-full bg-white text-orange-600 hover:bg-orange-50 font-bold text-lg py-6"
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <Zap className="h-5 w-5 animate-spin" />
                                    Processing...
                                </span>
                            ) : (
                                <>
                                    Subscribe Now
                                    <Sparkles className="ml-2 h-5 w-5" />
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Additional Benefits */}
                <div className="mt-6 grid md:grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-50 rounded-lg p-4">
                        <Zap className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Instant Activation</p>
                        <p className="text-xs text-gray-600">Start using immediately</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                        <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Cancel Anytime</p>
                        <p className="text-xs text-gray-600">No commitments</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                        <Crown className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Exclusive Access</p>
                        <p className="text-xs text-gray-600">Premium restaurants</p>
                    </div>
                </div>
            </div>
        </div>
    )
}