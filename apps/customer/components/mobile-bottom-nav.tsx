"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { Home, Heart, ShoppingBag, Package, User } from "lucide-react"
import { useCart } from "./providers"

export default function MobileBottomNav() {
    const pathname = usePathname()
    const { cartItems } = useCart()
    const cartCount = cartItems.length

    // Hide on certain pages (checkout, driver pages, etc.)
    const hideOnPages = ["/checkout", "/driver", "/driver/login", "/driver/onboarding"]
    const shouldHide = hideOnPages.some(page => pathname.startsWith(page))

    if (shouldHide) return null

    const navItems = [
        {
            label: "Home",
            icon: Home,
            href: "/",
            activePaths: ["/"]
        },
        {
            label: "Favorites",
            icon: Heart,
            href: "/profile/favorites",
            activePaths: ["/profile/favorites"]
        },
        {
            label: "Cart",
            icon: ShoppingBag,
            href: "/cart",
            activePaths: ["/cart"],
            badge: cartCount
        },
        {
            label: "Orders",
            icon: Package,
            href: "/profile/orders",
            activePaths: ["/profile/orders", "/order"]
        },
        {
            label: "Profile",
            icon: User,
            href: "/profile",
            activePaths: ["/profile"]
        },
    ]

    const isActive = (item: typeof navItems[0]) => {
        return item.activePaths.some(path => pathname === path || pathname.startsWith(path + "/"))
    }

    return (
        <motion.nav
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-t border-border/70 shadow-2xl md:hidden gpu-accelerated"
        >
            <div className="flex items-center justify-around h-16 px-2 safe-area-bottom">
                {navItems.map((item, index) => {
                    const active = isActive(item)
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="flex-1 flex flex-col items-center justify-center relative"
                        >
                            <motion.div
                                whileTap={{ scale: 0.9 }}
                                className="relative flex flex-col items-center justify-center w-full py-2"
                            >
                                {/* Active Indicator */}
                                {active && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-b-full"
                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    />
                                )}

                                {/* Icon */}
                                <div className="relative">
                                    <item.icon
                                        className={`h-6 w-6 transition-colors ${active
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                            }`}
                                    />

                                    {/* Badge */}
                                    {item.badge !== undefined && item.badge > 0 && (
                                        <motion.span
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-card shadow-lg"
                                        >
                                            {item.badge > 99 ? "99+" : item.badge}
                                        </motion.span>
                                    )}
                                </div>

                                {/* Label */}
                                <span
                                    className={`text-[10px] font-semibold mt-1 transition-colors ${active
                                        ? "text-primary"
                                        : "text-muted-foreground"
                                        }`}
                                >
                                    {item.label}
                                </span>

                                {/* Active Background */}
                                {active && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="absolute inset-0 bg-primary/10 rounded-xl -z-10"
                                    />
                                )}
                            </motion.div>
                        </Link>
                    )
                })}
            </div>
        </motion.nav>
    )
}
