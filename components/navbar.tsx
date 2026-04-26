import Link from "next/link"
import { ShoppingCart, User, Utensils, Bike, Crown } from "lucide-react"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import NavbarClient from "./navbar-client"
import NotificationBell from "./notifications/notification-bell"
import DarkModeToggle from "./dark-mode-toggle"
import AccessibilityMenu from "./accessibility-menu"

export default async function Navbar() {
    const session = await auth()

    let isPremium = false
    if (session?.user?.email) {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { premiumSubscription: true }
        })

        if (user?.premiumSubscription) {
            isPremium = user.premiumSubscription.status === "ACTIVE" &&
                new Date(user.premiumSubscription.endDate) > new Date()
        }
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-gray-200/50 shadow-sm">
            <div className="container mx-auto px-4 h-18 flex items-center justify-between">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 text-xl font-bold group"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-orange-500/20 rounded-xl blur-xl group-hover:bg-orange-500/30 transition-colors" />
                        <div className="relative bg-gradient-to-br from-orange-500 to-orange-600 p-2 rounded-xl text-white shadow-lg group-hover:shadow-xl transition-all">
                            <Utensils className="h-5 w-5" />
                        </div>
                    </div>
                    <span className="text-gradient-premium text-2xl tracking-tight">YumCart</span>
                    {isPremium && (
                        <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-xs font-bold rounded-full shadow-lg premium-glow">
                            <Crown className="h-3 w-3" />
                            Premium
                        </span>
                    )}
                </Link>

                <div className="flex items-center gap-3">
                    {/* Mobile Menu Button - visible on mobile */}
                    <NavbarClient
                        userName={session?.user?.name || null}
                        userEmail={session?.user?.email || null}
                        isPremium={isPremium}
                    />

                    {/* Desktop Navigation Items */}
                    <Link
                        href="/driver"
                        className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 hover:text-orange-600 bg-gray-50 hover:bg-orange-50 rounded-xl transition-all duration-200"
                    >
                        <Bike className="h-4 w-4" />
                        <span>Deliver with YumCart</span>
                    </Link>

                    {!isPremium && session && (
                        <Link
                            href="/profile/premium"
                            className="hidden md:flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-yellow-500 text-white text-sm font-bold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-200 premium-glow group"
                        >
                            <Crown className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                            <span>Go Premium</span>
                        </Link>
                    )}

                    {session && <NotificationBell />}

                    <AccessibilityMenu />
                    <DarkModeToggle />

                    <Link
                        href="/cart"
                        className="relative p-2.5 hover:bg-orange-50 rounded-xl transition-all duration-200 group"
                    >
                        <ShoppingCart className="h-5 w-5 text-gray-700 group-hover:text-orange-600 transition-colors" />
                        {/* <span className="absolute top-0 right-0 h-5 w-5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg">2</span> */}
                    </Link>

                    {session ? (
                        <Link
                            href="/profile"
                            className="hidden sm:flex items-center gap-2.5 hover:bg-gray-50 rounded-xl px-3 py-2 transition-all duration-200 group"
                        >
                            <div className="relative h-9 w-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg group-hover:shadow-xl transition-all">
                                {session.user?.name?.[0] || "U"}
                                {isPremium && (
                                    <div className="absolute -top-1 -right-1 h-4 w-4 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center shadow-md">
                                        <Crown className="h-2.5 w-2.5 text-white fill-white" />
                                    </div>
                                )}
                            </div>
                            <span className="text-sm font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">
                                {session.user?.name?.split(" ")[0]}
                            </span>
                        </Link>
                    ) : (
                        <Link
                            href="/login"
                            className="hidden sm:block px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl text-sm font-bold hover:shadow-xl hover:scale-105 transition-all duration-200 premium-glow"
                        >
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    )
}
