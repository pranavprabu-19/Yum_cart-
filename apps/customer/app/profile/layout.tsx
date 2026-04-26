import { auth, signOut } from "@yum-cart/auth"
import Link from "next/link"
import { redirect } from "next/navigation"
import { User, Settings, MapPin, Wallet, ShoppingBag, BarChart3, LogOut, Crown, Gift, Users, Star, ChevronDown, Shield, Store, Bike } from "lucide-react"
import prisma from "@yum-cart/database"

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
    const session = await auth()
    const restaurantPortalUrl = process.env.NEXT_PUBLIC_RESTAURANT_PORTAL_URL || "http://localhost:3001"

    if (!session?.user?.email) {
        redirect("/login")
    }

    // Check premium status
    let isPremium = false
    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: { premiumSubscription: true }
    })

    if (user?.premiumSubscription) {
        isPremium = user.premiumSubscription.status === "ACTIVE" &&
            new Date(user.premiumSubscription.endDate) > new Date()
    }

    const navItems = [
        { label: "Overview", icon: User, href: "/profile" },
        { label: "Your Stats", icon: BarChart3, href: "/profile/stats" },
        { label: "Orders", icon: ShoppingBag, href: "/profile/orders" },
        { label: "Wallet", icon: Wallet, href: "/profile/wallet" },
        { label: "Address", icon: MapPin, href: "/profile/address" },
        { label: "Settings", icon: Settings, href: "/profile/settings" },
    ]

    const premiumSubItems = isPremium ? [
        { label: "Rewards", icon: Gift, href: "/premium/rewards" },
        { label: "Family Plan", icon: Users, href: "/premium/family" },
        { label: "Analytics", icon: BarChart3, href: "/premium/analytics" },
        { label: "Exclusive", icon: Star, href: "/premium/exclusive" },
    ] : []

    // Role-based portal items
    const portalItems = []
    if (user?.role === "ADMIN") {
        portalItems.push({ label: "Admin Portal", icon: Shield, href: "/admin", color: "purple", external: false })
    }
    if (user?.role === "RESTAURANT_ADMIN") {
        portalItems.push({ label: "Restaurant Portal", icon: Store, href: restaurantPortalUrl, color: "orange", external: true })
    }
    if (user?.role === "RIDER") {
        portalItems.push({ label: "Driver Portal", icon: Bike, href: "/driver", color: "blue", external: false })
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl modern-page">
            <h1 className="text-3xl font-bold text-foreground mb-8">My Account</h1>

            <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-1/4">
                    <div className="modern-surface overflow-hidden lg:sticky lg:top-24">
                        <div className="p-4 sm:p-6 bg-orange-50 border-b border-orange-100">
                            <h2 className="font-bold text-foreground text-base sm:text-lg">{session.user.name}</h2>
                            <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                        </div>
                        <nav className="p-2 space-y-1 overflow-x-auto lg:overflow-x-visible">
                            <div className="flex lg:flex-col gap-2 lg:gap-0 min-w-max lg:min-w-0">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base whitespace-nowrap touch-manipulation text-muted-foreground hover:bg-accent hover:text-primary active:bg-accent/80"
                                    >
                                        <item.icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                        <span>{item.label}</span>
                                    </Link>
                                ))}

                                {/* Premium Section */}
                                <div className="lg:pt-2 lg:mt-2 lg:border-t lg:border-gray-100">
                                    <Link
                                        href="/premium"
                                        className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base whitespace-nowrap touch-manipulation ${isPremium
                                                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 shadow-md shadow-amber-500/20"
                                                : "bg-gradient-to-r from-orange-500 to-yellow-500 text-white hover:from-orange-600 hover:to-yellow-600"
                                            }`}
                                    >
                                        <Crown className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                        <span>{isPremium ? "Premium" : "Upgrade to Premium"}</span>
                                        {isPremium && (
                                            <span className="ml-auto text-[10px] bg-white/20 px-2 py-0.5 rounded-full flex-shrink-0 font-bold">ACTIVE</span>
                                        )}
                                    </Link>

                                    {/* Premium Sub-items for premium users */}
                                    {isPremium && premiumSubItems.length > 0 && (
                                        <div className="hidden lg:block ml-4 mt-1 space-y-0.5 border-l-2 border-amber-200 pl-2">
                                            {premiumSubItems.map((subItem) => (
                                                <Link
                                                    key={subItem.href}
                                                    href={subItem.href}
                                                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                                                >
                                                    <subItem.icon className="h-4 w-4" />
                                                    <span>{subItem.label}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Role-Based Portal Section */}
                                {portalItems.length > 0 && (
                                    <div className="lg:pt-2 lg:mt-2 lg:border-t lg:border-gray-100">
                                        {portalItems.map((portal) => {
                                            const PortalIcon = portal.icon
                                            const portalClassName = `flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base whitespace-nowrap touch-manipulation text-white bg-gradient-to-r ${
                                                portal.color === "purple" ? "from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700" :
                                                portal.color === "orange" ? "from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700" :
                                                "from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                                            }`
                                            return portal.external ? (
                                                <a
                                                    key={portal.href}
                                                    href={portal.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={portalClassName}
                                                >
                                                    <PortalIcon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                                    <span>{portal.label}</span>
                                                </a>
                                            ) : (
                                                <Link
                                                    key={portal.href}
                                                    href={portal.href}
                                                    className={portalClassName}
                                                >
                                                    <PortalIcon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                                    <span>{portal.label}</span>
                                                </Link>
                                            )
                                        })}
                                    </div>
                                )}

                                <form action={async () => {
                                    "use server"
                                    await signOut({ redirectTo: "/" })
                                }} className="lg:mt-2 lg:pt-2 lg:border-t lg:border-gray-100">
                                    <button className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium text-left text-sm sm:text-base touch-manipulation active:bg-red-100">
                                        <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                        <span>Sign Out</span>
                                    </button>
                                </form>
                            </div>
                        </nav>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="w-full lg:w-3/4">
                    {children}
                </div>
            </div>
        </div>
    )
}
