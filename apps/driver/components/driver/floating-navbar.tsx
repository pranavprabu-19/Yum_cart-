"use client"

import { useState } from "react"
import { ProfileSheet } from "./profile-sheet"
import { VehicleSettingsSheet } from "./vehicle-settings-sheet"
import { SupportSheet } from "./support-sheet"

import { motion, AnimatePresence } from "framer-motion"
import { Wallet, Star, Bike, Headphones, Zap, IndianRupee, TrendingUp, Crown } from "lucide-react"
import { formatPrice } from "@yum-cart/lib"

interface FloatingNavbarProps {
    earnings: number
    orders: number
    driver?: any
    reviews?: any[]
}

export function FloatingNavbar({ earnings, orders, driver, reviews = [] }: FloatingNavbarProps) {
    const [showProfile, setShowProfile] = useState(false)
    const [showVehicleSettings, setShowVehicleSettings] = useState(false)
    const [showSupport, setShowSupport] = useState(false)
    const parsedVehicle = (() => {
        if (!driver?.vehicleDetails) return { type: "BIKE", plateNumber: "" }
        try {
            const raw = JSON.parse(driver.vehicleDetails as string)
            return {
                type: raw.type || "BIKE",
                plateNumber: raw.plateNumber || raw.number || ""
            }
        } catch {
            return { type: "BIKE", plateNumber: "" }
        }
    })()

    return (
        <>
            <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="fixed top-0 left-0 right-0 z-30 p-4 pt-safe"
            >
                {/* Premium Glass Container */}
                <div className="relative max-w-md mx-auto">
                    {/* Outer Glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-purple-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-50" />

                    {/* Main HUD */}
                    <div className="relative bg-gray-950/90 backdrop-blur-2xl text-white p-2 rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
                        {/* Animated Border Gradient */}
                        <div className="absolute inset-0 rounded-3xl p-[1px] overflow-hidden pointer-events-none">
                            <motion.div
                                className="absolute inset-0 bg-gradient-to-r from-orange-500 via-purple-500 to-blue-500 opacity-30"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                style={{ transformOrigin: "center" }}
                            />
                        </div>

                        {/* Top Highlight */}
                        <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

                        <div className="relative flex items-center gap-3">
                            {/* Profile Avatar - Premium */}
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="relative cursor-pointer"
                                onClick={() => setShowProfile(true)}
                            >
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 via-red-500 to-purple-600 p-[2px] shadow-lg shadow-orange-500/30">
                                    <div className="w-full h-full rounded-[14px] bg-gray-900 flex items-center justify-center overflow-hidden">
                                        <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-400 to-pink-500">
                                            {driver?.name?.charAt(0) || "D"}
                                        </span>
                                    </div>
                                </div>
                                {/* Online Indicator */}
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-gray-950 rounded-full shadow-lg shadow-emerald-500/50"
                                />
                                {/* Crown for Premium */}
                                <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute -top-2 -right-2 w-5 h-5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg"
                                >
                                    <Crown className="w-3 h-3 text-white" />
                                </motion.div>
                            </motion.div>

                            {/* Center Stats */}
                            <div className="flex-1 flex items-center justify-center gap-3">
                                {/* Live Status */}
                                <div className="flex flex-col items-center">
                                    <motion.div
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="flex items-center gap-1.5 bg-emerald-500/15 px-3 py-1 rounded-xl border border-emerald-500/30"
                                    >
                                        <motion.span
                                            animate={{ scale: [1, 1.3, 1] }}
                                            transition={{ duration: 1.5, repeat: Infinity }}
                                            className="w-2 h-2 bg-emerald-400 rounded-full shadow-lg shadow-emerald-500/50"
                                        />
                                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">Live</span>
                                    </motion.div>
                                </div>

                                <div className="w-px h-8 bg-white/10" />

                                {/* Earnings Display - Premium */}
                                <div className="flex flex-col items-center">
                                    <motion.div
                                        key={earnings}
                                        initial={{ y: -10, opacity: 0, scale: 0.8 }}
                                        animate={{ y: 0, opacity: 1, scale: 1 }}
                                        className="flex items-center gap-0.5"
                                    >
                                        <IndianRupee className="w-4 h-4 text-emerald-400" />
                                        <span className="font-black text-xl text-white tracking-tight">{earnings}</span>
                                    </motion.div>
                                    <div className="flex items-center gap-1">
                                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Today</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Actions */}
                            <div className="flex items-center gap-2">
                                {/* Vehicle Button */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowVehicleSettings(true)}
                                    className="w-11 h-11 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center border border-white/10 transition-all group"
                                >
                                    <Bike className="w-5 h-5 text-orange-400 group-hover:text-orange-300 transition-colors" />
                                </motion.button>

                                {/* Support Button - Premium */}
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setShowSupport(true)}
                                    className="relative w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/40 overflow-hidden group"
                                >
                                    {/* Button Shimmer */}
                                    <motion.div
                                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                        initial={{ x: "-100%" }}
                                        animate={{ x: "100%" }}
                                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                                    />
                                    <Headphones className="w-5 h-5 text-white relative z-10" />
                                </motion.button>
                            </div>
                        </div>

                        {/* Bottom Highlight */}
                        <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                </div>
            </motion.div>

            {/* Profile Drawer */}
            {driver && (
                <ProfileSheet
                    isOpen={showProfile}
                    onClose={() => setShowProfile(false)}
                    driver={driver}
                    reviews={reviews}
                    onOpenVehicleSettings={() => {
                        setShowProfile(false)
                        setShowVehicleSettings(true)
                    }}
                    onOpenSupport={() => {
                        setShowProfile(false)
                        setShowSupport(true)
                    }}
                />
            )}

            {/* Vehicle Settings Drawer */}
            <VehicleSettingsSheet
                isOpen={showVehicleSettings}
                onClose={() => setShowVehicleSettings(false)}
                currentVehicle={parsedVehicle}
            />

            {/* Support Sheet */}
            <SupportSheet
                isOpen={showSupport}
                onClose={() => setShowSupport(false)}
            />
        </>
    )
}
