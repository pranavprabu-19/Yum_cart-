"use client"

import { motion } from "framer-motion"
import { 
    Gift, Sparkles, Truck, Percent, Star, Crown, Clock,
    Lock, CheckCircle, AlertTriangle, Coins
} from "lucide-react"
import { formatPrice } from "@/lib/utils"

interface Reward {
    id: string
    name: string
    description: string | null
    image: string | null
    pointsCost: number
    category: string
    rewardType: string
    rewardValue: number
    minOrder: number
    maxDiscount: number | null
    stock: number | null
    validDays: number
    isActive: boolean
    isPremiumOnly: boolean
}

interface RewardCardProps {
    reward: Reward
    userPoints: number
    isPremium: boolean
    onRedeem: () => void
}

const categoryIcons: Record<string, any> = {
    "FREE_DELIVERY": Truck,
    "DISCOUNT": Percent,
    "EXCLUSIVE_ITEM": Star,
    "PARTNER_REWARD": Gift
}

const categoryColors: Record<string, { gradient: string; glow: string }> = {
    "FREE_DELIVERY": { gradient: "from-blue-500 to-cyan-600", glow: "shadow-blue-500/30" },
    "DISCOUNT": { gradient: "from-emerald-500 to-green-600", glow: "shadow-emerald-500/30" },
    "EXCLUSIVE_ITEM": { gradient: "from-purple-500 to-pink-600", glow: "shadow-purple-500/30" },
    "PARTNER_REWARD": { gradient: "from-orange-500 to-red-600", glow: "shadow-orange-500/30" }
}

export function RewardCard({ reward, userPoints, isPremium, onRedeem }: RewardCardProps) {
    const Icon = categoryIcons[reward.category] || Gift
    const colors = categoryColors[reward.category] || categoryColors["PARTNER_REWARD"]
    const canAfford = userPoints >= reward.pointsCost
    const canRedeem = canAfford && (!reward.isPremiumOnly || isPremium)
    const isLimitedStock = reward.stock !== null && reward.stock <= 5
    const isOutOfStock = reward.stock !== null && reward.stock <= 0

    const getRewardValueDisplay = () => {
        switch (reward.rewardType) {
            case "DISCOUNT_PERCENTAGE":
                return `${reward.rewardValue}% OFF`
            case "DISCOUNT_FIXED":
                return `₹${reward.rewardValue} OFF`
            case "FREE_ITEM":
                return "FREE"
            case "COUPON":
                return `₹${reward.rewardValue}`
            default:
                return `₹${reward.rewardValue}`
        }
    }

    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            className={`relative overflow-hidden bg-gray-900/80 backdrop-blur-xl rounded-2xl border ${
                reward.isPremiumOnly ? "border-amber-500/30" : "border-white/10"
            } group`}
        >
            {/* Premium Badge */}
            {reward.isPremiumOnly && (
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-gradient-to-r from-amber-500 to-orange-600 px-2 py-1 rounded-lg">
                    <Crown className="w-3 h-3 text-white" />
                    <span className="text-[10px] font-bold text-white">PREMIUM</span>
                </div>
            )}

            {/* Limited Stock Badge */}
            {isLimitedStock && !isOutOfStock && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-red-500/20 border border-red-500/30 px-2 py-1 rounded-lg">
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                    <span className="text-[10px] font-bold text-red-400">Only {reward.stock} left</span>
                </div>
            )}

            {/* Out of Stock Overlay */}
            {isOutOfStock && (
                <div className="absolute inset-0 z-20 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="text-center">
                        <AlertTriangle className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                        <span className="text-sm font-bold text-gray-400">Out of Stock</span>
                    </div>
                </div>
            )}

            {/* Card Content */}
            <div className="p-4">
                {/* Icon & Value */}
                <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${colors.gradient} rounded-2xl flex items-center justify-center shadow-lg ${colors.glow}`}>
                        <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-right">
                        <span className="text-2xl font-black text-white">{getRewardValueDisplay()}</span>
                        {reward.minOrder > 0 && (
                            <p className="text-[10px] text-gray-400">Min. order ₹{reward.minOrder}</p>
                        )}
                    </div>
                </div>

                {/* Title & Description */}
                <h3 className="font-bold text-white text-lg mb-1 truncate">{reward.name}</h3>
                <p className="text-sm text-gray-400 line-clamp-2 mb-4 min-h-[40px]">
                    {reward.description || "Redeem this reward for exclusive benefits"}
                </p>

                {/* Validity */}
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <Clock className="w-3 h-3" />
                    <span>Valid for {reward.validDays} days after redemption</span>
                </div>

                {/* Divider */}
                <div className="h-px bg-white/10 mb-4" />

                {/* Points & Redeem Button */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Coins className="w-5 h-5 text-amber-400" />
                        <span className="text-lg font-black text-white">{reward.pointsCost.toLocaleString()}</span>
                        <span className="text-xs text-gray-400">points</span>
                    </div>

                    <motion.button
                        whileHover={{ scale: canRedeem && !isOutOfStock ? 1.05 : 1 }}
                        whileTap={{ scale: canRedeem && !isOutOfStock ? 0.95 : 1 }}
                        onClick={canRedeem && !isOutOfStock ? onRedeem : undefined}
                        disabled={!canRedeem || isOutOfStock}
                        className={`px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                            canRedeem && !isOutOfStock
                                ? `bg-gradient-to-r ${colors.gradient} text-white shadow-lg ${colors.glow}`
                                : "bg-gray-800 text-gray-500 cursor-not-allowed"
                        }`}
                    >
                        {!canAfford ? (
                            <>
                                <Lock className="w-4 h-4" />
                                Need {(reward.pointsCost - userPoints).toLocaleString()} more
                            </>
                        ) : reward.isPremiumOnly && !isPremium ? (
                            <>
                                <Crown className="w-4 h-4" />
                                Premium Only
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Redeem
                            </>
                        )}
                    </motion.button>
                </div>
            </div>

            {/* Bottom Glow */}
            <div className={`absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
        </motion.div>
    )
}
