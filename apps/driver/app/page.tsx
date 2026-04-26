
import { getDriverSession } from "@/app/actions/driver"
import { getAvailableOrders, getActiveOrder } from "@/app/actions/order-driver"
import { getDriverStats, getDriverReviews } from "@/app/actions/driver-stats"
import { OrderRequestCard } from "@/components/driver/order-request-card"
import { updateDriverStatus } from "@/app/actions/driver"
import { Power, SignalOff } from "lucide-react"
import { DriverMapBackground } from "@/components/driver/driver-map-background"
import { FloatingNavbar } from "@/components/driver/floating-navbar"
import { AnimatedEmptyState } from "@/components/driver/animated-empty-state"
import { BottomSheet } from "@/components/driver/bottom-sheet"
import { ActiveOrderManager } from "@/components/driver/active-order-manager"
import { FeedbackBanner } from "@yum-cart/ui"

import DriverStatusPage from "./status/page"
import DriverLoginPage from "./login/page"
import DriverOnboardingPage from "./onboarding/page"

export default async function DriverPage() {
    const driver = await getDriverSession()

    // 1. Unauthenticated -> Show Login
    if (!driver) {
        return <DriverLoginPage />
    }

    // 2. Unverified -> Show Onboarding or Status
    if (!driver.isVerified) {
        // If documents exist, it means they are under review
        if (driver.documents) {
            return <DriverStatusPage />
        }
        // Otherwise, show onboarding form
        return <DriverOnboardingPage />
    }

    let ordersData: any[] = []
    let activeOrder: any = null
    let reviews: any[] = []
    let stats: any = { today: { earnings: 0, deliveries: 0 } }
    let loadError = ""

    try {
        ordersData = await getAvailableOrders()
        activeOrder = await getActiveOrder(driver.id)
        stats = await getDriverStats()
        reviews = await getDriverReviews(driver.id)
    } catch (error) {
        console.error("Error loading driver data:", error)
        loadError = "Couldn’t refresh live orders. Pull to retry or reload the page."
    }

    const availableOrders = ordersData.filter(o => !o.deliveryPartnerId && driver.status === "AVAILABLE")

    return (
        <div className="relative min-h-screen bg-gray-950 text-white overflow-hidden font-sans selection:bg-orange-500/30">
            {driver.status === "OFFLINE" && (
                <div className="min-h-screen flex items-center justify-center px-6">
                    <div className="w-full max-w-md modern-surface bg-gray-900/90 border-white/10 p-6 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                            <SignalOff className="h-7 w-7 text-gray-300" />
                        </div>
                        <h2 className="text-2xl font-black text-white">You are offline</h2>
                        <p className="mt-2 text-sm text-gray-400">
                            Go online to receive nearby delivery requests and start your shift.
                        </p>
                        <form action={updateDriverStatus.bind(null, "AVAILABLE")} className="mt-6">
                            <button className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 py-3 font-bold text-white shadow-lg shadow-orange-500/30">
                                Go Online
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {(driver.status === "AVAILABLE" || driver.status === "BUSY") && (
                <>
                    {/* Background Map - Only visible when ONLINE */}
                    <DriverMapBackground
                        user={
                            (driver.currentLat && driver.currentLng)
                                ? { lat: driver.currentLat, lng: driver.currentLng, address: "Your Location" }
                                : (activeOrder
                                    ? {
                                        lat: activeOrder.status === "ACCEPTED" || activeOrder.status === "PREPARING" ? activeOrder.restaurant.latitude : (activeOrder.deliveryLat || 0),
                                        lng: activeOrder.status === "ACCEPTED" || activeOrder.status === "PREPARING" ? activeOrder.restaurant.longitude : (activeOrder.deliveryLng || 0),
                                        address: activeOrder.status === "ACCEPTED" || activeOrder.status === "PREPARING" ? activeOrder.restaurant.address : (activeOrder.deliveryAddress || "Delivery Loc")
                                    }
                                    : (availableOrders.length > 0
                                        ? { lat: availableOrders[0].restaurant.latitude, lng: availableOrders[0].restaurant.longitude, address: "Nearby Orders" }
                                        : undefined)
                                )
                        }
                        orders={availableOrders}
                    />

                    {/* Floating Header */}
                    <FloatingNavbar earnings={stats.today.earnings} orders={stats.today.deliveries} driver={driver} reviews={reviews} />

                    {loadError && (
                        <div className="fixed top-20 left-1/2 z-30 w-[min(92vw,30rem)] -translate-x-1/2">
                            <FeedbackBanner
                                variant="error"
                                message={loadError}
                                className="border-red-500/20 bg-red-500/10 text-red-200"
                            />
                        </div>
                    )}

                    {/* Connection Status Indicator for BUSY state */}
                    {driver.status === "BUSY" && (
                        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-20">
                            <div className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                                </span>
                                <span className="text-xs text-orange-200 font-medium tracking-wide">ON DELIVERY</span>
                            </div>
                        </div>
                    )}

                    {/* Idle State - "Finding Orders" at bottom */}
                    {!activeOrder && availableOrders.length === 0 && driver.status === "AVAILABLE" && (
                        <div className="fixed bottom-0 left-0 right-0 z-40 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-32 pb-8 flex flex-col items-center">

                            {/* Scanning Animation Container */}
                            <div className="relative mb-8">
                                <div className="absolute inset-0 bg-orange-500/20 blur-3xl animate-pulse-slow"></div>
                                <div className="absolute -inset-10 border border-white/5 rounded-full animate-[spin_4s_linear_infinite]" />
                                <div className="absolute -inset-20 border border-white/5 rounded-full animate-[spin_8s_linear_infinite_reverse]" />
                                <div className="bg-black/60 backdrop-blur-xl p-8 rounded-full border border-orange-500/30 relative z-10 shadow-[0_0_50px_rgba(249,115,22,0.2)]">
                                    <AnimatedEmptyState />
                                </div>
                                <div className="absolute bottom-[-20px] left-1/2 -translate-x-1/2 whitespace-nowrap">
                                    <div className="bg-orange-600 text-white text-[10px] font-bold px-3 py-1 rounded-full animate-bounce shadow-lg">
                                        SCANNING FOR ORDERS...
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/5 backdrop-blur-md p-2 rounded-full border border-white/10 flex items-center justify-between w-full max-w-xs shadow-2xl relative overflow-hidden group">
                                <form action={updateDriverStatus.bind(null, "OFFLINE")} className="w-full">
                                    <button className="relative w-full h-14 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center gap-3 font-bold text-gray-300 transition-all border border-white/5 group-hover:border-red-500/30 group-hover:bg-red-900/20 group-hover:text-red-400">
                                        <Power className="w-5 h-5" />
                                        <span className="tracking-wider uppercase text-xs">End Shift / Go Offline</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Active Order / Order Requests - Bottom Sheets */}
                    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
                        {/* We make the container pointer-events-none so map is clickable behind, 
                             but buttons are auto-pointer-events-auto */}

                        {/* Order Requests */}
                        {availableOrders.length > 0 && !activeOrder && driver.status === "AVAILABLE" && (
                            <div className="pointer-events-auto pb-safe-area">
                                <BottomSheet isOpen={true} title={`New Request (${availableOrders.length})`} showClose={false}>
                                    <div className="space-y-4">
                                        {availableOrders.map(order => (
                                            <OrderRequestCard key={order.id} order={order} />
                                        ))}
                                    </div>
                                </BottomSheet>
                            </div>
                        )}

                        {/* Active Delivery Flow */}
                        {activeOrder && (
                            <ActiveOrderManager activeOrder={activeOrder} />
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
