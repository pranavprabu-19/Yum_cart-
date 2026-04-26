"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Coins, TrendingUp, TrendingDown, ChevronDown, ChevronUp,
    Gift, ShoppingBag, Star, Users, Sparkles, History
} from "lucide-react"

interface PointsTransaction {
    id: string
    amount: number
    type: string
    description: string
    createdAt: string
}

interface PointsBalanceProps {
    balance: number
    history: PointsTransaction[]
    isPremium: boolean
}

const transactionIcons: Record<string, any> = {
    "EARNED_ORDER": ShoppingBag,
    "EARNED_REVIEW": Star,
    "EARNED_REFERRAL": Users,
    "REDEEMED": Gift,
    "EXPIRED": TrendingDown,
    "BONUS": Sparkles
}

export function PointsBalance({ balance, history, isPremium }: PointsBalanceProps) {
    const [showHistory, setShowHistory] = useState(false)

    const recentEarnings = history
        .filter(t => t.amount > 0)
        .slice(0, 3)
        .reduce((sum, t) => sum + t.amount, 0)

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden"
        >
            {/* Main Balance */}
            <div className="p-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                            className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30"
                        >
                            <Coins className="w-8 h-8 text-white" />
                        </motion.div>
                        <div>
                            <p className="text-sm text-white/60 font-medium mb-1">Your Balance</p>
                            <motion.div
                                key={balance}
                                initial={{ scale: 1.2, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="flex items-baseline gap-2"
                            >
                                <span className="text-4xl font-black text-white">{balance.toLocaleString()}</span>
                                <span className="text-lg text-white/60">points</span>
                            </motion.div>
                        </div>
                    </div>

                    {/* Multiplier Badge */}
                    {isPremium && (
                        <div className="text-right">
                            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500/20 to-green-500/20 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                                <TrendingUp className="w-4 h-4 text-emerald-400" />
                                <span className="text-sm font-bold text-emerald-400">3x Points</span>
                            </div>
                            <p className="text-[10px] text-white/40 mt-1">Premium Multiplier Active</p>
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3 mt-5">
                    <div className="bg-white/5 rounded-xl p-3">
                        <div className="flex items-center gap-2 text-emerald-400 mb-1">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-xs font-bold">Recent Earnings</span>
                        </div>
                        <p className="text-lg font-bold text-white">+{recentEarnings.toLocaleString()}</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3">
                        <div className="flex items-center gap-2 text-amber-400 mb-1">
                            <Gift className="w-4 h-4" />
                            <span className="text-xs font-bold">Can Redeem</span>
                        </div>
                        <p className="text-lg font-bold text-white">{Math.floor(balance / 100)} rewards</p>
                    </div>
                </div>
            </div>

            {/* History Toggle */}
            <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 transition-colors border-t border-white/10"
            >
                <History className="w-4 h-4 text-white/60" />
                <span className="text-sm font-medium text-white/60">Points History</span>
                {showHistory ? (
                    <ChevronUp className="w-4 h-4 text-white/60" />
                ) : (
                    <ChevronDown className="w-4 h-4 text-white/60" />
                )}
            </button>

            {/* History Dropdown */}
            <AnimatePresence>
                {showHistory && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                            {history.length === 0 ? (
                                <p className="text-center text-sm text-white/40 py-4">No transactions yet</p>
                            ) : (
                                history.slice(0, 10).map((transaction, i) => {
                                    const Icon = transactionIcons[transaction.type] || Coins
                                    const isPositive = transaction.amount > 0

                                    return (
                                        <motion.div
                                            key={transaction.id}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="flex items-center gap-3 bg-white/5 rounded-xl p-3"
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                                isPositive ? "bg-emerald-500/20" : "bg-red-500/20"
                                            }`}>
                                                <Icon className={`w-5 h-5 ${isPositive ? "text-emerald-400" : "text-red-400"}`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-white truncate">
                                                    {transaction.description}
                                                </p>
                                                <p className="text-xs text-white/40">
                                                    {new Date(transaction.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className={`text-sm font-bold ${
                                                isPositive ? "text-emerald-400" : "text-red-400"
                                            }`}>
                                                {isPositive ? "+" : ""}{transaction.amount.toLocaleString()}
                                            </span>
                                        </motion.div>
                                    )
                                })
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
