"use client"

import { BottomSheet } from "./bottom-sheet"
import { LogOut, User, Phone, Mail, Award, Calendar, Truck, Crown, Star, Shield, ChevronRight, Settings, Bell, HelpCircle, Sparkles } from "lucide-react"
import { logoutDriver } from "@/app/actions/driver"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

interface ProfileSheetProps {
    isOpen: boolean
    onClose: () => void
    driver: any
    reviews?: any[]
    onOpenVehicleSettings?: () => void
    onOpenSupport?: () => void
}

export function ProfileSheet({
    isOpen,
    onClose,
    driver,
    reviews = [],
    onOpenVehicleSettings,
    onOpenSupport
}: ProfileSheetProps) {
    const vehicle = driver.vehicleDetails ? JSON.parse(driver.vehicleDetails as string) : null

    const menuItems = [
        { icon: Phone, label: "Phone", value: driver.phone, color: "from-blue-500 to-indigo-600" },
        { icon: Mail, label: "Email", value: driver.email, color: "from-purple-500 to-pink-600" },
        ...(vehicle ? [{ icon: Truck, label: "Vehicle", value: `${vehicle.type} - ${vehicle.number}`, color: "from-orange-500 to-red-600" }] : []),
        { icon: Calendar, label: "Member Since", value: new Date(driver.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), color: "from-emerald-500 to-teal-600" }
    ]

    const quickActions = [
        { icon: Settings, label: "Vehicle", onClick: onOpenVehicleSettings },
        { icon: Bell, label: "Notifications", onClick: undefined },
        { icon: HelpCircle, label: "Help", onClick: onOpenSupport }
    ]

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="" showClose={true}>
            <div className="space-y-5 pb-6 bg-gray-950 -mx-6 -mt-4 px-6 pt-4">
                {/* Premium Profile Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-gray-950 border border-white/10 p-6"
                >
                    {/* Background Effects */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
                    
                    {/* Top Highlight */}
                    <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

                    <div className="relative z-10 flex flex-col items-center">
                        {/* Avatar with Premium Ring */}
                        <div className="relative mb-4">
                            <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 p-[3px]"
                                style={{ width: "calc(100% + 6px)", height: "calc(100% + 6px)", top: "-3px", left: "-3px" }}
                            />
                            <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-orange-500/30 border-4 border-gray-950">
                                {driver.name?.[0] || "D"}
                            </div>
                            {/* Crown Badge */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.3, type: "spring" }}
                                className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/40 border-2 border-gray-950"
                            >
                                <Crown className="w-4 h-4 text-white" />
                            </motion.div>
                        </div>

                        {/* Name & Badge */}
                        <h2 className="text-2xl font-black text-white mb-2">{driver.name}</h2>
                        <div className="flex items-center gap-2">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-3 py-1.5 rounded-xl border border-amber-500/30"
                            >
                                <Sparkles className="w-4 h-4 text-amber-400" />
                                <span className="text-sm font-bold text-amber-400">Elite Driver</span>
                            </motion.div>
                            <div className="flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span className="text-sm font-bold text-white">{driver.rating?.toFixed(1) || "5.0"}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: "Deliveries", value: driver.totalDeliveries || "0", icon: Truck },
                        { label: "Earnings", value: `₹${driver.totalEarnings?.toFixed(0) || "0"}`, icon: Award },
                        { label: "Rating", value: driver.rating?.toFixed(1) || "5.0", icon: Star }
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + i * 0.1 }}
                            className="bg-gray-900/80 rounded-2xl p-3 border border-white/5 text-center"
                        >
                            <stat.icon className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                            <p className="text-lg font-black text-white">{stat.value}</p>
                            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
                {/* Profile Details */}
                <div className="space-y-2">
                    {menuItems.map((item, index) => (
                        <motion.div 
                            key={item.label}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                            className="bg-gray-900/80 backdrop-blur-sm p-4 rounded-2xl flex items-center gap-4 border border-white/5 group hover:border-white/10 transition-colors cursor-pointer"
                        >
                            <div className={`w-11 h-11 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                                <item.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{item.label}</p>
                                <p className="font-bold text-white truncate">{item.value}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                        </motion.div>
                    ))}
                </div>

                {/* Customer Reviews Section */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Customer Reviews</h3>
                        <span className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-full">
                            {reviews.length} Total
                        </span>
                    </div>

                    <div className="space-y-3">
                        {reviews.slice(0, 3).map((review, i) => (
                            <motion.div
                                key={review.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="bg-white/5 rounded-2xl p-4 border border-white/5"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-[10px] font-bold text-orange-400">
                                            {review.user.name[0]}
                                        </div>
                                        <span className="text-xs font-bold text-gray-200">{review.user.name}</span>
                                    </div>
                                    <div className="flex items-center gap-0.5">
                                        {[...Array(5)].map((_, starI) => (
                                            <Star 
                                                key={starI} 
                                                className={`w-3 h-3 ${starI < review.rating ? "text-amber-400 fill-amber-400" : "text-gray-700"}`} 
                                            />
                                        ))}
                                    </div>
                                </div>
                                {review.comment && (
                                    <p className="text-xs text-gray-400 italic leading-relaxed line-clamp-2">
                                        "{review.comment}"
                                    </p>
                                )}
                            </motion.div>
                        ))}

                        {reviews.length === 0 && (
                            <div className="bg-white/5 rounded-2xl p-6 border border-dashed border-white/10 text-center">
                                <p className="text-xs text-gray-500 font-medium">No reviews yet. Complete more deliveries to see feedback!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2">
                    {quickActions.map((action, i) => (
                        <motion.button
                            key={action.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + i * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={action.onClick}
                            className={`flex-1 rounded-2xl p-3 border flex flex-col items-center gap-2 transition-colors ${
                                action.onClick
                                    ? "bg-gray-900/80 hover:bg-gray-800/80 border-white/5"
                                    : "bg-gray-900/50 border-white/5 opacity-50 cursor-not-allowed"
                            }`}
                        >
                            <action.icon className="w-5 h-5 text-gray-400" />
                            <span className="text-xs font-bold text-gray-400">{action.label}</span>
                        </motion.button>
                    ))}
                </div>

                {/* Logout Action */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="pt-4"
                >
                    <form action={logoutDriver}>
                        <Button
                            variant="destructive"
                            className="w-full h-14 gap-3 text-md font-black rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 shadow-lg shadow-red-500/10 transition-all"
                        >
                            <LogOut className="w-5 h-5" /> Sign Out
                        </Button>
                    </form>
                    <p className="text-center text-[10px] text-gray-600 mt-4 font-mono">
                        YumCart Driver v2.0.0 • Premium Edition
                    </p>
                </motion.div>
            </div>
        </BottomSheet>
    )
}
