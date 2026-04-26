"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import {
    X, 
    Home, 
    Search, 
    ShoppingBag, 
    User, 
    Bike, 
    Crown, 
    LogOut, 
    Settings, 
    Wallet, 
    MapPin, 
    BarChart3,
    Utensils,
    Sparkles,
    Menu,
    Package,
    Shield,
    Store
} from "lucide-react"
import { usePathname } from "next/navigation"

interface MobileMenuProps {
    isOpen: boolean
    onClose: () => void
    userName?: string | null
    userEmail?: string | null
    isPremium: boolean
    cartItemCount?: number
    userRole?: string | null
}

export default function MobileMenu({ 
    isOpen, 
    onClose, 
    userName, 
    userEmail,
    isPremium,
    cartItemCount = 0,
    userRole = null
}: MobileMenuProps) {
    const pathname = usePathname()
    const restaurantPortalUrl = process.env.NEXT_PUBLIC_RESTAURANT_PORTAL_URL || "http://localhost:3001"
    
    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'unset'
        }
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [isOpen])

    const menuItems = [
        { label: "Home", icon: Home, href: "/", primary: true },
        { label: "Cart", icon: ShoppingBag, href: "/cart", badge: cartItemCount, primary: true },
        { label: "Orders", icon: Package, href: "/profile/orders", primary: false },
        { label: "Profile", icon: User, href: "/profile", primary: false },
        { label: "Wallet", icon: Wallet, href: "/profile/wallet", primary: false },
        { label: "Address", icon: MapPin, href: "/profile/address", primary: false },
        { label: "Stats", icon: BarChart3, href: "/profile/stats", primary: false },
        { label: "Settings", icon: Settings, href: "/profile/settings", primary: false },
    ]


    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Menu Drawer */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl z-50 overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 p-6 text-white relative overflow-hidden">
                            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
                            
                            <div className="relative z-10 flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/30">
                                        <Utensils className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-lg">YumCart</h2>
                                        {isPremium && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <Crown className="h-3 w-3" />
                                                <span className="text-xs font-semibold">Premium</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-white/20 rounded-xl transition-colors active:scale-95"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            {/* User Info */}
                            {userName && (
                                <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg border-2 border-white/30">
                                            {userName[0]?.toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-white truncate">{userName}</p>
                                            {userEmail && (
                                                <p className="text-xs text-white/80 truncate">{userEmail}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Menu Items */}
                        <div className="p-4 space-y-2">
                            {/* Premium CTA */}
                            {!isPremium && (
                                <Link
                                    href="/profile/premium"
                                    onClick={onClose}
                                    className="block mb-4"
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className="bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl p-4 text-white relative overflow-hidden group"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                                        <div className="relative z-10 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Crown className="h-5 w-5" />
                                                <div>
                                                    <p className="font-bold">Go Premium</p>
                                                    <p className="text-xs text-orange-50">Unlock exclusive benefits</p>
                                                </div>
                                            </div>
                                            <Sparkles className="h-5 w-5" />
                                        </div>
                                    </motion.div>
                                </Link>
                            )}

                            {/* Role-Based Portal Links */}
                            {userRole === "ADMIN" && (
                                <Link
                                    href="/admin"
                                    onClick={onClose}
                                    className="block"
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-all"
                                    >
                                        <Shield className="h-5 w-5" />
                                        <span className="font-semibold">Admin Portal</span>
                                    </motion.div>
                                </Link>
                            )}

                            {userRole === "RESTAURANT_ADMIN" && (
                                <a
                                    href={restaurantPortalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={onClose}
                                    className="block"
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200 transition-all"
                                    >
                                        <Store className="h-5 w-5" />
                                        <span className="font-semibold">Restaurant Portal</span>
                                    </motion.div>
                                </a>
                            )}

                            {userRole === "RIDER" && (
                                <Link
                                    href="/driver"
                                    onClick={onClose}
                                    className="block"
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                                            pathname.startsWith("/driver")
                                                ? "bg-blue-50 text-blue-600 border-2 border-blue-200"
                                                : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                                        }`}
                                    >
                                        <Bike className="h-5 w-5" />
                                        <span className="font-semibold">Driver Portal</span>
                                    </motion.div>
                                </Link>
                            )}

                            {/* Deliver with YumCart (for non-role users) */}
                            {!userRole || (userRole !== "RIDER" && userRole !== "ADMIN" && userRole !== "RESTAURANT_ADMIN") && (
                                <Link
                                    href="/driver"
                                    onClick={onClose}
                                    className="block"
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                                            pathname.startsWith("/driver")
                                                ? "bg-orange-50 text-orange-600 border-2 border-orange-200"
                                                : "bg-gray-50 text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                                        }`}
                                    >
                                        <Bike className="h-5 w-5" />
                                        <span className="font-semibold">Deliver with YumCart</span>
                                    </motion.div>
                                </Link>
                            )}

                            {/* Divider */}
                            <div className="h-px bg-gray-200 my-4"></div>

                            {/* Navigation Items */}
                            {menuItems.map((item, index) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                >
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all ${
                                            pathname === item.href
                                                ? "bg-orange-50 text-orange-600 border-2 border-orange-200"
                                                : "hover:bg-gray-50 text-gray-700"
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className="h-5 w-5" />
                                            <span className="font-semibold">{item.label}</span>
                                        </div>
                                        {item.badge !== undefined && item.badge > 0 && (
                                            <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full min-w-[24px] text-center">
                                                {item.badge}
                                            </span>
                                        )}
                                    </motion.div>
                                </Link>
                            ))}

                            {/* Premium Link (if premium) */}
                            {isPremium && (
                                <Link
                                    href="/profile/premium"
                                    onClick={onClose}
                                >
                                    <motion.div
                                        whileTap={{ scale: 0.98 }}
                                        className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-gradient-to-r from-orange-50 to-yellow-50 text-orange-700 border border-orange-200"
                                    >
                                        <Crown className="h-5 w-5" />
                                        <span className="font-semibold">Premium Benefits</span>
                                    </motion.div>
                                </Link>
                            )}

                            {/* Sign Out */}
                            <div className="pt-4 border-t border-gray-200 mt-4">
                                <form action="/api/auth/signout" method="POST">
                                    <motion.button
                                        type="submit"
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-red-600 hover:bg-red-50 transition-colors touch-manipulation"
                                    >
                                        <LogOut className="h-5 w-5" />
                                        <span className="font-semibold">Sign Out</span>
                                    </motion.button>
                                </form>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
