"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Trophy, Star, Flame, Award, Crown, Zap, Target, Medal,
    ChevronRight, Lock, CheckCircle, TrendingUp, Users, Gift,
    Sparkles, Shield, Timer, MapPin, IndianRupee
} from "lucide-react"

interface GamificationProps {
    driverStats: {
        level: number
        xp: number
        xpToNextLevel: number
        totalDeliveries: number
        rating: number
        streak: number
    }
}

export function Gamification({ driverStats }: GamificationProps) {
    const [activeTab, setActiveTab] = useState<"badges" | "levels" | "leaderboard">("badges")

    // Mock badges data
    const badges = [
        { id: "speed-demon", name: "Speed Demon", description: "Complete 10 deliveries under 20 mins", icon: Zap, color: "from-yellow-500 to-orange-600", earned: true, progress: 100 },
        { id: "night-owl", name: "Night Owl", description: "Complete 25 deliveries after 10 PM", icon: Star, color: "from-purple-500 to-indigo-600", earned: true, progress: 100 },
        { id: "rain-rider", name: "Rain Rider", description: "Deliver in rain 10 times", icon: Shield, color: "from-blue-500 to-cyan-600", earned: false, progress: 70 },
        { id: "streak-master", name: "Streak Master", description: "Maintain 7-day delivery streak", icon: Flame, color: "from-red-500 to-orange-600", earned: true, progress: 100 },
        { id: "five-star", name: "Five Star Hero", description: "Get 50 five-star ratings", icon: Star, color: "from-amber-500 to-yellow-600", earned: false, progress: 80 },
        { id: "marathon", name: "Marathon Driver", description: "Complete 100 deliveries in a week", icon: Medal, color: "from-emerald-500 to-teal-600", earned: false, progress: 45 },
        { id: "early-bird", name: "Early Bird", description: "Start 20 deliveries before 8 AM", icon: Timer, color: "from-pink-500 to-rose-600", earned: false, progress: 30 },
        { id: "explorer", name: "City Explorer", description: "Deliver to 50 unique locations", icon: MapPin, color: "from-green-500 to-emerald-600", earned: true, progress: 100 },
        { id: "big-earner", name: "Big Earner", description: "Earn ₹50,000 in a month", icon: IndianRupee, color: "from-cyan-500 to-blue-600", earned: false, progress: 65 },
    ]

    // Level progression
    const levels = [
        { level: 1, title: "Rookie", minXP: 0, perks: ["Basic support", "Standard orders"] },
        { level: 2, title: "Apprentice", minXP: 500, perks: ["Priority support", "5% more orders"] },
        { level: 3, title: "Pro", minXP: 1500, perks: ["Instant payouts", "10% more orders"] },
        { level: 4, title: "Expert", minXP: 3500, perks: ["Premium zones", "15% bonus on weekends"] },
        { level: 5, title: "Elite", minXP: 7000, perks: ["VIP support", "20% more tips"] },
        { level: 6, title: "Master", minXP: 12000, perks: ["First access to surge", "25% bonus"] },
        { level: 7, title: "Legend", minXP: 20000, perks: ["All perks unlocked", "Legend badge"] },
    ]

    // Leaderboard
    const leaderboard = [
        { rank: 1, name: "Rajesh K.", deliveries: 234, earnings: 18500, avatar: "R" },
        { rank: 2, name: "Amit S.", deliveries: 228, earnings: 17800, avatar: "A" },
        { rank: 3, name: "Priya M.", deliveries: 215, earnings: 16900, avatar: "P" },
        { rank: 4, name: "You", deliveries: driverStats.totalDeliveries, earnings: 15200, avatar: "Y", isCurrentUser: true },
        { rank: 5, name: "Suresh R.", deliveries: 198, earnings: 14500, avatar: "S" },
        { rank: 6, name: "Kavitha L.", deliveries: 185, earnings: 13800, avatar: "K" },
        { rank: 7, name: "Manoj P.", deliveries: 172, earnings: 12900, avatar: "M" },
    ]

    const currentLevel = levels.find(l => l.level === driverStats.level) || levels[0]
    const nextLevel = levels.find(l => l.level === driverStats.level + 1)
    const progressToNextLevel = nextLevel ? ((driverStats.xp - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100 : 100

    const earnedBadges = badges.filter(b => b.earned)
    const inProgressBadges = badges.filter(b => !b.earned)

    return (
        <div className="space-y-5 p-4">
            {/* Level Header Card */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-950 rounded-3xl border border-white/10 p-5"
            >
                {/* Background Effects */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl" />

                <div className="relative z-10 flex items-center gap-4">
                    {/* Level Badge */}
                    <div className="relative">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 p-[2px] blur-sm"
                            style={{ width: "calc(100% + 4px)", height: "calc(100% + 4px)", top: "-2px", left: "-2px" }}
                        />
                        <div className="relative w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex flex-col items-center justify-center shadow-2xl shadow-orange-500/30 border-4 border-gray-950">
                            <Crown className="w-6 h-6 text-white mb-0.5" />
                            <span className="text-2xl font-black text-white">{driverStats.level}</span>
                        </div>
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-black text-white">{currentLevel.title}</h2>
                            {driverStats.level >= 5 && (
                                <span className="text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/30">
                                    ELITE
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{driverStats.xp.toLocaleString()} XP</p>
                        
                        {/* XP Progress */}
                        {nextLevel && (
                            <div>
                                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progressToNextLevel}%` }}
                                        transition={{ duration: 1 }}
                                        className="h-full bg-gradient-to-r from-orange-500 to-pink-500 rounded-full"
                                    />
                                </div>
                                <p className="text-[10px] text-gray-500 mt-1">
                                    {nextLevel.minXP - driverStats.xp} XP to {nextLevel.title}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Streak Counter */}
                    <div className="text-center">
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-red-500/30"
                        >
                            <Flame className="w-5 h-5 text-white" />
                            <span className="text-lg font-black text-white">{driverStats.streak}</span>
                        </motion.div>
                        <p className="text-[10px] text-gray-400 mt-1 font-bold">STREAK</p>
                    </div>
                </div>
            </motion.div>

            {/* Tab Selector */}
            <div className="flex bg-gray-900/80 rounded-2xl p-1 border border-white/5">
                {(["badges", "levels", "leaderboard"] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
                            activeTab === tab
                                ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                {activeTab === "badges" && (
                    <motion.div
                        key="badges"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-4"
                    >
                        {/* Earned Badges */}
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Trophy className="w-4 h-4 text-amber-400" />
                                Earned ({earnedBadges.length})
                            </h3>
                            <div className="grid grid-cols-3 gap-3">
                                {earnedBadges.map((badge, i) => (
                                    <motion.div
                                        key={badge.id}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="relative bg-gray-900/80 rounded-2xl p-3 border border-white/10 text-center group cursor-pointer"
                                    >
                                        <div className={`w-12 h-12 mx-auto bg-gradient-to-br ${badge.color} rounded-xl flex items-center justify-center shadow-lg mb-2`}>
                                            <badge.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <p className="text-xs font-bold text-white truncate">{badge.name}</p>
                                        <CheckCircle className="w-4 h-4 text-emerald-400 absolute top-2 right-2" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* In Progress Badges */}
                        <div>
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Target className="w-4 h-4 text-blue-400" />
                                In Progress ({inProgressBadges.length})
                            </h3>
                            <div className="space-y-2">
                                {inProgressBadges.map((badge, i) => (
                                    <motion.div
                                        key={badge.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="bg-gray-900/80 rounded-2xl p-4 border border-white/5 flex items-center gap-4"
                                    >
                                        <div className={`w-12 h-12 bg-gradient-to-br ${badge.color} rounded-xl flex items-center justify-center shadow-lg opacity-60`}>
                                            <badge.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-white text-sm">{badge.name}</h4>
                                            <p className="text-xs text-gray-400 truncate">{badge.description}</p>
                                            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden mt-2">
                                                <div 
                                                    className={`h-full bg-gradient-to-r ${badge.color} rounded-full`}
                                                    style={{ width: `${badge.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-gray-400">{badge.progress}%</span>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {activeTab === "levels" && (
                    <motion.div
                        key="levels"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-3"
                    >
                        {levels.map((level, i) => {
                            const isCurrentLevel = level.level === driverStats.level
                            const isUnlocked = level.level <= driverStats.level
                            const isNext = level.level === driverStats.level + 1

                            return (
                                <motion.div
                                    key={level.level}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className={`relative bg-gray-900/80 rounded-2xl p-4 border ${
                                        isCurrentLevel 
                                            ? "border-orange-500/50 bg-orange-500/5" 
                                            : isNext 
                                                ? "border-white/10" 
                                                : "border-white/5"
                                    }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                            isUnlocked 
                                                ? "bg-gradient-to-br from-orange-500 to-red-600" 
                                                : "bg-gray-800"
                                        }`}>
                                            {isUnlocked ? (
                                                <span className="text-xl font-black text-white">{level.level}</span>
                                            ) : (
                                                <Lock className="w-5 h-5 text-gray-600" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h4 className={`font-bold ${isUnlocked ? "text-white" : "text-gray-500"}`}>
                                                    {level.title}
                                                </h4>
                                                {isCurrentLevel && (
                                                    <span className="text-[10px] font-bold text-orange-400 bg-orange-500/20 px-2 py-0.5 rounded-full">
                                                        CURRENT
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500">{level.minXP.toLocaleString()} XP required</p>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-600" />
                                    </div>
                                    
                                    {/* Perks */}
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {level.perks.map((perk, j) => (
                                            <span 
                                                key={j} 
                                                className={`text-[10px] px-2 py-0.5 rounded-full ${
                                                    isUnlocked 
                                                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                                                        : "bg-gray-800 text-gray-500"
                                                }`}
                                            >
                                                {perk}
                                            </span>
                                        ))}
                                    </div>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                )}

                {activeTab === "leaderboard" && (
                    <motion.div
                        key="leaderboard"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="space-y-3"
                    >
                        {/* Top 3 Podium */}
                        <div className="flex items-end justify-center gap-2 mb-6">
                            {[leaderboard[1], leaderboard[0], leaderboard[2]].map((driver, i) => {
                                const heights = ["h-20", "h-28", "h-16"]
                                const colors = [
                                    "from-gray-400 to-gray-500",
                                    "from-amber-400 to-yellow-500",
                                    "from-orange-600 to-orange-700"
                                ]
                                return (
                                    <motion.div
                                        key={driver.rank}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="flex flex-col items-center"
                                    >
                                        <div className={`w-12 h-12 bg-gradient-to-br ${colors[i]} rounded-full flex items-center justify-center text-white font-bold mb-2 shadow-lg`}>
                                            {driver.avatar}
                                        </div>
                                        <p className="text-xs font-bold text-white mb-1">{driver.name}</p>
                                        <div className={`w-16 ${heights[i]} bg-gradient-to-t from-gray-800 to-gray-700 rounded-t-xl flex flex-col items-center justify-end pb-2`}>
                                            {driver.rank === 1 && <Crown className="w-5 h-5 text-amber-400 mb-1" />}
                                            <span className="text-lg font-black text-white">#{driver.rank}</span>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>

                        {/* Full Leaderboard */}
                        {leaderboard.slice(3).map((driver, i) => (
                            <motion.div
                                key={driver.rank}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className={`bg-gray-900/80 rounded-2xl p-4 border ${
                                    driver.isCurrentUser ? "border-orange-500/50 bg-orange-500/5" : "border-white/5"
                                } flex items-center gap-4`}
                            >
                                <span className="text-lg font-black text-gray-500 w-8">#{driver.rank}</span>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    driver.isCurrentUser 
                                        ? "bg-gradient-to-br from-orange-500 to-red-600" 
                                        : "bg-gray-800"
                                } text-white font-bold`}>
                                    {driver.avatar}
                                </div>
                                <div className="flex-1">
                                    <p className={`font-bold ${driver.isCurrentUser ? "text-orange-400" : "text-white"}`}>
                                        {driver.name}
                                        {driver.isCurrentUser && <span className="text-xs ml-2">(You)</span>}
                                    </p>
                                    <p className="text-xs text-gray-500">{driver.deliveries} deliveries</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-emerald-400">₹{driver.earnings.toLocaleString()}</p>
                                    <p className="text-[10px] text-gray-500">This week</p>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
