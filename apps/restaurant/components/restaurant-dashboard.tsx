"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Store, ShoppingBag, IndianRupee, TrendingUp, Clock, Star,
    ChefHat, Package, Truck, CheckCircle, XCircle, Bell,
    Menu, Settings, BarChart3, FileText, Users, ArrowUpRight,
    Eye, RefreshCw, Power, PowerOff, LayoutDashboard, Receipt
} from "lucide-react"
import Link from "next/link"
import { formatPrice } from "@yum-cart/lib"
import { RestaurantAnalyticsDashboard } from "@/components/restaurant-admin/analytics-dashboard"
import { RestaurantSettingsForm } from "@/components/restaurant-admin/settings-form"
import { ReportsViewer } from "@/components/restaurant-admin/reports-viewer"

interface OrderItem {
    name: string
    quantity: number
}

interface Order {
    id: string
    status: string
    total: number
    createdAt: Date | string
    customerName: string | null
    customerPhone: string | null
    items: OrderItem[]
}

interface TopItem {
    id: string
    name: string
    price: number
    image: string | null
    totalSold: number
}

interface RestaurantStats {
    restaurant: {
        id: string
        name: string
        image: string | null
        status: string
        isOpen: boolean
        rating: number
        reviewCount: number
    }
    todayOrders: number
    todayRevenue: number
    weeklyRevenue: number
    monthlyRevenue: number
    pendingOrders: number
    totalOrders: number
    avgRating: number
    recentOrders: Order[]
    topItems: TopItem[]
    userRole: string
}

interface AnalyticsData {
    revenue: {
        today: number
        week: number
        month: number
        lastMonth: number
        trends: Array<{ date: string; revenue: number; orders: number }>
        hourly: Array<{ hour: number; revenue: number; orders: number }>
        growth: number
    }
    orders: {
        today: number
        week: number
        month: number
        total: number
        avgOrderValue: number
        statusDistribution: Array<{ status: string; count: number; percentage: number }>
        cancellationRate: number
        completionRate: number
    }
    menu: {
        topSellingItems: Array<{ name: string; category: string; quantity: number; revenue: number }>
        categoryPerformance: Array<{ category: string; quantity: number; revenue: number }>
    }
    customers: {
        unique: number
        total: number
        avgValue: number
    }
    ratings: {
        average: number
        count: number
        distribution: Array<{ rating: number; count: number; percentage: number }>
    }
}

interface RestaurantData {
    id: string
    name: string
    description: string
    phone: string
    email: string
    website: string
    address: string
    addressLine2: string
    city: string
    state: string
    pincode: string
    country: string
    gstin: string
    panNumber: string
    fssaiLicense: string
    upiId: string
    bankAccountName: string
    bankAccountNo: string
    bankName: string
    bankIfsc: string
    bankBranch: string
    openTime: string
    closeTime: string
    workingDays: string
    isOpen: boolean
    autoAcceptOrders: boolean
    avgPrepTime: number
    minOrderAmount: number
    maxOrderAmount: number | null
    deliveryRadius: number
    cuisine: string
    restaurantType: string
    hasDineIn: boolean
    hasTakeaway: boolean
    hasDelivery: boolean
    status: string
}

interface ReportOrder {
    id: string
    status: string
    total: number
    subtotal: number
    cgst: number
    sgst: number
    igst: number
    deliveryFee: number
    packagingFee: number
    discount: number
    createdAt: Date | string
    user: {
        name: string
        phone: string | null
        email: string | null
    }
    items: Array<{
        quantity: number
        price: number
        menuItem: {
            name: string
            category: string
            price: number
        }
    }>
    invoice?: {
        invoiceNumber: string
    } | null
}

interface Invoice {
    id: string
    invoiceNumber: string
    createdAt: Date | string
    subtotal: number
    cgst: number
    sgst: number
    igst: number
    total: number
    order: {
        id: string
        createdAt: Date | string
        status: string
    }
}

interface Review {
    id: string
    rating: number
    comment: string | null
    createdAt: Date | string
    user: {
        name: string
    }
}

interface DashboardProps {
    stats: RestaurantStats
    analytics?: AnalyticsData
    restaurantData?: RestaurantData
    orders?: ReportOrder[]
    invoices?: Invoice[]
    reviews?: Review[]
}

const statusColors: Record<string, { bg: string; text: string; icon: any }> = {
    "PENDING": { bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600", icon: Clock },
    "CONFIRMED": { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-600", icon: CheckCircle },
    "PREPARING": { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-600", icon: ChefHat },
    "READY": { bg: "bg-indigo-100 dark:bg-indigo-900/30", text: "text-indigo-600", icon: Package },
    "PICKED_UP": { bg: "bg-cyan-100 dark:bg-cyan-900/30", text: "text-cyan-600", icon: Truck },
    "DELIVERED": { bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-600", icon: CheckCircle },
    "CANCELLED": { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-600", icon: XCircle }
}

type TabType = "dashboard" | "analytics" | "reviews" | "settings" | "reports"

export function RestaurantDashboard({ stats, analytics, restaurantData, orders = [], invoices = [], reviews = [] }: DashboardProps) {
    const [isOpen, setIsOpen] = useState(stats.restaurant.isOpen)
    const [toggling, setToggling] = useState(false)
    const [activeTab, setActiveTab] = useState<TabType>("dashboard")
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const toggleRestaurantStatus = async () => {
        setToggling(true)
        try {
            const response = await fetch(`/api/restaurant-admin/toggle-status`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ restaurantId: stats.restaurant.id, isOpen: !isOpen })
            })
            if (response.ok) {
                setIsOpen(!isOpen)
            }
        } catch (error) {
            console.error("Failed to toggle status:", error)
        } finally {
            setToggling(false)
        }
    }

    const tabs = [
        { id: "dashboard" as TabType, label: "Dashboard", icon: LayoutDashboard, color: "emerald" },
        { id: "analytics" as TabType, label: "Analytics", icon: BarChart3, color: "blue" },
        { id: "reviews" as TabType, label: "Reviews", icon: Star, color: "amber" },
        { id: "settings" as TabType, label: "Settings", icon: Settings, color: "purple" },
        { id: "reports" as TabType, label: "Reports", icon: Receipt, color: "orange" }
    ]

    const renderDashboardContent = () => (
        <div className="space-y-8">
            {/* Pending Orders Alert */}
            {stats.pendingOrders > 0 && (
                <motion.div
                    initial={mounted ? { opacity: 0, y: -10 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                            <Bell className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="font-bold text-amber-800 dark:text-amber-200">
                                {stats.pendingOrders} order{stats.pendingOrders > 1 ? "s" : ""} need attention
                            </p>
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                Review and accept pending orders
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/restaurant-admin/orders?status=pending"
                        className="px-4 py-2 bg-amber-500 text-white font-bold rounded-xl hover:bg-amber-600 transition-colors"
                    >
                        View Orders
                    </Link>
                </motion.div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <IndianRupee className="w-6 h-6" />
                        </div>
                        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Today</span>
                    </div>
                    <p className="text-3xl font-black">{formatPrice(stats.todayRevenue)}</p>
                    <p className="text-white/70 text-sm">Today's Revenue</p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-orange-600" />
                        </div>
                        <span className="text-xs text-muted-foreground font-bold">
                            Live
                        </span>
                    </div>
                    <p className="text-3xl font-black text-gray-900 dark:text-white">{stats.todayOrders}</p>
                    <p className="text-gray-500 text-sm">Today's Orders</p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                            <IndianRupee className="w-6 h-6 text-blue-600" />
                        </div>
                        <span className="text-xs text-gray-400">This Week</span>
                    </div>
                    <p className="text-3xl font-black text-gray-900 dark:text-white">{formatPrice(stats.weeklyRevenue)}</p>
                    <p className="text-gray-500 text-sm">Weekly Revenue</p>
                </motion.div>

                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    transition={{ delay: 0.3 }}
                    className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                            <Star className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                    <p className="text-3xl font-black text-gray-900 dark:text-white">{stats.avgRating.toFixed(1)}</p>
                    <p className="text-gray-500 text-sm">{stats.restaurant.reviewCount} reviews</p>
                </motion.div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Orders */}
                <motion.div
                    initial={mounted ? { opacity: 0, x: -20 } : false}
                    animate={mounted ? { opacity: 1, x: 0 } : false}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Clock className="w-5 h-5 text-orange-500" />
                            Recent Orders
                        </h3>
                        <Link href="/restaurant-admin/orders" className="text-sm text-emerald-500 font-medium hover:underline flex items-center gap-1">
                            View All <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {stats.recentOrders.slice(0, 5).map((order) => {
                            const statusInfo = statusColors[order.status] || statusColors["PENDING"]
                            const StatusIcon = statusInfo.icon
                            return (
                                <div key={order.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                                                    #{order.id.slice(-6).toUpperCase()}
                                                </span>
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${statusInfo.bg} ${statusInfo.text}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                {order.items.map(i => `${i.quantity}x ${i.name}`).join(", ")}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {order.customerName} • {new Date(order.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                                            </p>
                                        </div>
                                        <span className="font-bold text-gray-900 dark:text-white">
                                            {formatPrice(order.total)}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                        {stats.recentOrders.length === 0 && (
                            <div className="p-8 text-center text-gray-400">
                                No orders yet today
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Top Selling Items */}
                <motion.div
                    initial={mounted ? { opacity: 0, x: 20 } : false}
                    animate={mounted ? { opacity: 1, x: 0 } : false}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden"
                >
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-emerald-500" />
                            Top Selling Items
                        </h3>
                        <Link href="/restaurant-admin/menu" className="text-sm text-emerald-500 font-medium hover:underline flex items-center gap-1">
                            Manage Menu <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {stats.topItems.map((item, i) => (
                            <div key={item.id} className="p-4 flex items-center gap-4">
                                <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${i === 0 ? "bg-amber-100 text-amber-600" :
                                        i === 1 ? "bg-gray-100 text-gray-600" :
                                            i === 2 ? "bg-orange-100 text-orange-600" :
                                                "bg-gray-50 text-gray-400"
                                    }`}>
                                    #{i + 1}
                                </span>
                                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden flex-shrink-0">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ChefHat className="w-6 h-6 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 dark:text-white truncate">{item.name}</p>
                                    <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-gray-900 dark:text-white">{item.totalSold}</p>
                                    <p className="text-xs text-gray-400">sold</p>
                                </div>
                            </div>
                        ))}
                        {stats.topItems.length === 0 && (
                            <div className="p-8 text-center text-gray-400">
                                No sales data yet
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Header */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                            <Store className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{stats.restaurant.name}</h1>
                            <div className="flex items-center gap-2 text-sm">
                                <span className={`flex items-center gap-1 ${isOpen ? "text-emerald-500" : "text-red-500"}`}>
                                    <span className={`w-2 h-2 rounded-full ${isOpen ? "bg-emerald-500" : "bg-red-500"}`} />
                                    {isOpen ? "Open" : "Closed"}
                                </span>
                                <span className="text-gray-400">•</span>
                                <span className="flex items-center gap-1 text-amber-500">
                                    <Star className="w-4 h-4 fill-current" />
                                    {stats.avgRating.toFixed(1)}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleRestaurantStatus}
                            disabled={toggling}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${isOpen
                                    ? "bg-red-100 dark:bg-red-900/30 text-red-600 hover:bg-red-200"
                                    : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 hover:bg-emerald-200"
                                }`}
                        >
                            {isOpen ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                            {toggling ? "..." : isOpen ? "Close Store" : "Open Store"}
                        </button>
                        <Link
                            href="/restaurant-admin/orders"
                            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 relative"
                        >
                            <ShoppingBag className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                            {stats.pendingOrders > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                    {stats.pendingOrders}
                                </span>
                            )}
                        </Link>
                        <Link
                            href="/restaurant-admin/menu"
                            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                        >
                            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-[73px] z-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                        {tabs.map((tab) => {
                            const TabIcon = tab.icon
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`relative flex items-center gap-2 px-6 py-4 font-semibold text-sm transition-all whitespace-nowrap ${activeTab === tab.id
                                            ? "text-orange-600 dark:text-orange-400"
                                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                                        }`}
                                >
                                    <TabIcon className={`w-5 h-5 ${activeTab === tab.id ? "text-orange-600 dark:text-orange-400" : ""}`} />
                                    <span>{tab.label}</span>
                                    {activeTab === tab.id && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-full"
                                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                </button>
                            )
                        })}
                    </div>
                    <div className="pb-3 flex items-center gap-2 overflow-x-auto">
                        <Link href="/restaurant-admin/orders" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Orders</Link>
                        <Link href="/restaurant-admin/menu" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Menu</Link>
                        <Link href="/restaurant-admin/analytics" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Analytics</Link>
                        <Link href="/restaurant-admin/settings" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Settings</Link>
                        <Link href="/restaurant-admin/reports" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Reports</Link>
                        <Link href="/restaurant-admin/invoices" className="px-3 py-1.5 text-xs rounded-full bg-accent text-accent-foreground hover:bg-accent/80">Invoices</Link>
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <AnimatePresence mode="wait">
                    {activeTab === "dashboard" && (
                        <motion.div
                            key="dashboard"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderDashboardContent()}
                        </motion.div>
                    )}

                    {activeTab === "analytics" && analytics && (
                        <motion.div
                            key="analytics"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            <RestaurantAnalyticsDashboard
                                analytics={analytics}
                                restaurantName={stats.restaurant.name}
                            />
                        </motion.div>
                    )}

                    {activeTab === "reviews" && (
                        <motion.div
                            key="reviews"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Customer Reviews</h2>
                                    <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-xl border border-amber-100 dark:border-amber-800">
                                        <Star className="w-5 h-5 text-amber-500 fill-current" />
                                        <span className="text-xl font-bold text-amber-700 dark:text-amber-300">
                                            {stats.avgRating.toFixed(1)}
                                        </span>
                                        <span className="text-sm text-amber-600 dark:text-amber-400">
                                            ({stats.restaurant.reviewCount} reviews)
                                        </span>
                                    </div>
                                </div>

                                <div className="grid gap-4">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400">
                                                        <Users className="w-6 h-6" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-900 dark:text-white">{review.user.name}</h4>
                                                        <p className="text-xs text-gray-500">
                                                            Review #{review.id.slice(-6).toUpperCase()} • {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`w-4 h-4 ${i < review.rating ? "text-amber-500 fill-current" : "text-gray-200 dark:text-gray-700"}`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            {review.comment && (
                                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                                                    "{review.comment}"
                                                </p>
                                            )}
                                        </div>
                                    ))}

                                    {reviews.length === 0 && (
                                        <div className="bg-white dark:bg-gray-900 p-12 rounded-2xl border border-gray-100 dark:border-gray-800 text-center">
                                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Star className="w-8 h-8 text-gray-400" />
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No reviews yet</h3>
                                            <p className="text-gray-500">Customer reviews will appear here once they start rating your restaurant.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "settings" && restaurantData && (
                        <motion.div
                            key="settings"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="max-w-4xl mx-auto">
                                <RestaurantSettingsForm restaurant={restaurantData} />
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "reports" && (
                        <motion.div
                            key="reports"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ReportsViewer
                                restaurantName={stats.restaurant.name}
                                restaurantId={stats.restaurant.id}
                                orders={orders}
                                invoices={invoices}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
