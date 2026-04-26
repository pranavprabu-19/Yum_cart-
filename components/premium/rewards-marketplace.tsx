"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Gift, Sparkles, Truck, Percent, Star, Crown, ChevronRight,
    Clock, CheckCircle, AlertCircle, Search, Filter, Coins
} from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { getRewards, getUserPoints, redeemReward, getRewardCategories } from "@/actions/rewards"
import { RewardCard } from "./reward-card"
import { RedemptionModal } from "./redemption-modal"
import { PointsBalance } from "./points-balance"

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

const categoryIcons: Record<string, any> = {
    "FREE_DELIVERY": Truck,
    "DISCOUNT": Percent,
    "EXCLUSIVE_ITEM": Star,
    "PARTNER_REWARD": Gift,
    "ALL": Sparkles
}

const categoryLabels: Record<string, string> = {
    "FREE_DELIVERY": "Free Delivery",
    "DISCOUNT": "Discounts",
    "EXCLUSIVE_ITEM": "Exclusive Items",
    "PARTNER_REWARD": "Partner Rewards",
    "ALL": "All Rewards"
}

export function RewardsMarketplace() {
    const [rewards, setRewards] = useState<Reward[]>([])
    const [userPoints, setUserPoints] = useState(0)
    const [pointsHistory, setPointsHistory] = useState<any[]>([])
    const [isPremium, setIsPremium] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState("ALL")
    const [categories, setCategories] = useState<{ name: string; count: number }[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedReward, setSelectedReward] = useState<Reward | null>(null)
    const [showRedemptionModal, setShowRedemptionModal] = useState(false)
    const [redemptionResult, setRedemptionResult] = useState<any>(null)
    const [redeeming, setRedeeming] = useState(false)

    useEffect(() => {
        loadData()
    }, [selectedCategory])

    const loadData = async () => {
        setLoading(true)
        try {
            const [rewardsData, pointsData, categoriesData] = await Promise.all([
                getRewards(selectedCategory === "ALL" ? undefined : selectedCategory),
                getUserPoints(),
                getRewardCategories()
            ])
            
            setRewards(rewardsData.rewards)
            setIsPremium(rewardsData.isPremium)
            setUserPoints(pointsData.balance)
            setPointsHistory(pointsData.history || [])
            setCategories([{ name: "ALL", count: 0 }, ...categoriesData])
        } catch (error) {
            console.error("Error loading data:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleRedeem = async (reward: Reward) => {
        setSelectedReward(reward)
        setShowRedemptionModal(true)
    }

    const confirmRedemption = async () => {
        if (!selectedReward) return

        setRedeeming(true)
        try {
            const result = await redeemReward(selectedReward.id)
            setRedemptionResult(result)
            if (result.success) {
                setUserPoints(prev => prev - selectedReward.pointsCost)
                // Reload rewards to update stock
                const rewardsData = await getRewards(selectedCategory === "ALL" ? undefined : selectedCategory)
                setRewards(rewardsData.rewards)
            }
        } catch (error) {
            setRedemptionResult({ error: "Failed to redeem reward" })
        } finally {
            setRedeeming(false)
        }
    }

    const closeModal = () => {
        setShowRedemptionModal(false)
        setSelectedReward(null)
        setRedemptionResult(null)
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-950 to-gray-900">
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-red-600 to-pink-700 px-6 py-8">
                {/* Background Effects */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-yellow-500/10 rounded-full blur-2xl" />
                
                <div className="relative z-10 max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-6"
                    >
                        <div>
                            <h1 className="text-3xl font-black text-white mb-2">Rewards Marketplace</h1>
                            <p className="text-white/70">Redeem your points for exclusive rewards</p>
                        </div>
                        {isPremium && (
                            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/30">
                                <Crown className="w-5 h-5 text-amber-400" />
                                <span className="text-sm font-bold text-white">Premium Member</span>
                            </div>
                        )}
                    </motion.div>

                    {/* Points Balance Widget */}
                    <PointsBalance 
                        balance={userPoints} 
                        history={pointsHistory}
                        isPremium={isPremium}
                    />
                </div>
            </div>

            {/* Categories */}
            <div className="sticky top-0 z-20 bg-gray-950/95 backdrop-blur-xl border-b border-white/10 px-6 py-4">
                <div className="max-w-6xl mx-auto">
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {categories.map((category) => {
                            const Icon = categoryIcons[category.name] || Gift
                            const isSelected = selectedCategory === category.name
                            
                            return (
                                <motion.button
                                    key={category.name}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setSelectedCategory(category.name)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                                        isSelected
                                            ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30"
                                            : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {categoryLabels[category.name] || category.name}
                                    {category.count > 0 && (
                                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                                            isSelected ? "bg-white/20" : "bg-white/10"
                                        }`}>
                                            {category.count}
                                        </span>
                                    )}
                                </motion.button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Rewards Grid */}
            <div className="px-6 py-8">
                <div className="max-w-6xl mx-auto">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-gray-900/80 rounded-2xl h-64 animate-pulse" />
                            ))}
                        </div>
                    ) : rewards.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-16"
                        >
                            <Gift className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white mb-2">No rewards available</h3>
                            <p className="text-gray-400">Check back soon for new rewards!</p>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence mode="popLayout">
                                {rewards.map((reward, index) => (
                                    <motion.div
                                        key={reward.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <RewardCard
                                            reward={reward}
                                            userPoints={userPoints}
                                            isPremium={isPremium}
                                            onRedeem={() => handleRedeem(reward)}
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            {/* Redemption Modal */}
            <RedemptionModal
                isOpen={showRedemptionModal}
                onClose={closeModal}
                reward={selectedReward}
                userPoints={userPoints}
                onConfirm={confirmRedemption}
                loading={redeeming}
                result={redemptionResult}
            />
        </div>
    )
}
