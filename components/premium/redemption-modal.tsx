"use client"

import { motion, AnimatePresence } from "framer-motion"
import { 
    X, Gift, Sparkles, CheckCircle, AlertCircle, Copy, 
    Clock, Coins, ArrowRight, PartyPopper
} from "lucide-react"
import { useState } from "react"

interface Reward {
    id: string
    name: string
    description: string | null
    pointsCost: number
    rewardType: string
    rewardValue: number
    validDays: number
}

interface RedemptionModalProps {
    isOpen: boolean
    onClose: () => void
    reward: Reward | null
    userPoints: number
    onConfirm: () => void
    loading: boolean
    result: {
        success?: boolean
        error?: string
        redemption?: {
            code: string
            expiresAt: string
            reward: {
                name: string
                rewardType: string
                rewardValue: number
            }
        }
    } | null
}

export function RedemptionModal({
    isOpen,
    onClose,
    reward,
    userPoints,
    onConfirm,
    loading,
    result
}: RedemptionModalProps) {
    const [copied, setCopied] = useState(false)

    const copyCode = () => {
        if (result?.redemption?.code) {
            navigator.clipboard.writeText(result.redemption.code)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    if (!reward) return null

    const remainingPoints = userPoints - reward.pointsCost

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-x-4 top-1/2 -translate-y-1/2 max-w-md mx-auto bg-gradient-to-b from-gray-900 to-gray-950 rounded-3xl border border-white/10 z-50 overflow-hidden"
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors z-10"
                        >
                            <X className="w-4 h-4 text-white" />
                        </button>

                        {result?.success ? (
                            /* Success State */
                            <div className="p-6 text-center">
                                {/* Confetti Animation */}
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30"
                                >
                                    <motion.div
                                        animate={{ rotate: [0, 10, -10, 0] }}
                                        transition={{ duration: 0.5, delay: 0.3 }}
                                    >
                                        <PartyPopper className="w-12 h-12 text-white" />
                                    </motion.div>
                                </motion.div>

                                <motion.h3
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-2xl font-black text-white mb-2"
                                >
                                    Reward Redeemed!
                                </motion.h3>
                                <motion.p
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="text-gray-400 mb-6"
                                >
                                    Your reward code is ready to use
                                </motion.p>

                                {/* Code Display */}
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.4 }}
                                    className="bg-white/5 rounded-2xl p-4 mb-6"
                                >
                                    <p className="text-xs text-gray-400 mb-2">Your Redemption Code</p>
                                    <div className="flex items-center justify-center gap-3">
                                        <span className="text-2xl font-mono font-bold text-white tracking-wider">
                                            {result.redemption?.code}
                                        </span>
                                        <button
                                            onClick={copyCode}
                                            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-colors"
                                        >
                                            {copied ? (
                                                <CheckCircle className="w-5 h-5 text-emerald-400" />
                                            ) : (
                                                <Copy className="w-5 h-5 text-white" />
                                            )}
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-center gap-2 mt-3 text-xs text-gray-400">
                                        <Clock className="w-3 h-3" />
                                        <span>Valid until {new Date(result.redemption?.expiresAt || "").toLocaleDateString()}</span>
                                    </div>
                                </motion.div>

                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={onClose}
                                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30"
                                >
                                    Awesome!
                                </motion.button>
                            </div>
                        ) : result?.error ? (
                            /* Error State */
                            <div className="p-6 text-center">
                                <div className="w-20 h-20 bg-red-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                    <AlertCircle className="w-10 h-10 text-red-400" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Redemption Failed</h3>
                                <p className="text-gray-400 mb-6">{result.error}</p>
                                <button
                                    onClick={onClose}
                                    className="w-full py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        ) : (
                            /* Confirmation State */
                            <div className="p-6">
                                <div className="text-center mb-6">
                                    <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
                                        <Gift className="w-10 h-10 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">Confirm Redemption</h3>
                                    <p className="text-gray-400 text-sm">You're about to redeem:</p>
                                </div>

                                {/* Reward Details */}
                                <div className="bg-white/5 rounded-2xl p-4 mb-6">
                                    <h4 className="font-bold text-white text-lg mb-2">{reward.name}</h4>
                                    <p className="text-sm text-gray-400 mb-4">{reward.description}</p>
                                    
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400">Points Required</span>
                                        <span className="font-bold text-white flex items-center gap-1">
                                            <Coins className="w-4 h-4 text-amber-400" />
                                            {reward.pointsCost.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm mt-2">
                                        <span className="text-gray-400">Valid For</span>
                                        <span className="font-bold text-white">{reward.validDays} days</span>
                                    </div>
                                </div>

                                {/* Points Summary */}
                                <div className="bg-white/5 rounded-2xl p-4 mb-6">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-gray-400">Your Balance</span>
                                        <span className="font-bold text-white">{userPoints.toLocaleString()} pts</span>
                                    </div>
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-gray-400">Cost</span>
                                        <span className="font-bold text-red-400">-{reward.pointsCost.toLocaleString()} pts</span>
                                    </div>
                                    <div className="h-px bg-white/10 my-3" />
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-400">Remaining</span>
                                        <span className="font-bold text-emerald-400">{remainingPoints.toLocaleString()} pts</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={onClose}
                                        className="flex-1 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={onConfirm}
                                        disabled={loading}
                                        className="flex-1 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                <span>Redeeming...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="w-5 h-5" />
                                                <span>Confirm</span>
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
