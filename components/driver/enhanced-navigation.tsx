"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Navigation, MapPin, Clock, Route, Zap, Phone, MessageCircle,
    ChevronUp, ChevronDown, Volume2, VolumeX, RefreshCw, ExternalLink,
    TrendingUp, AlertCircle, CheckCircle2, ArrowRight, Fuel, IndianRupee
} from "lucide-react"

interface EnhancedNavigationProps {
    order: {
        id: string
        status: string
        restaurant: {
            name: string
            address: string
            lat?: number
            lng?: number
        }
        user: {
            name: string
            phone?: string
        }
        deliveryAddress: string
        deliveryLat?: number
        deliveryLng?: number
    }
    driverLocation?: {
        lat: number
        lng: number
    }
}

export function EnhancedNavigation({ order, driverLocation }: EnhancedNavigationProps) {
    const [isExpanded, setIsExpanded] = useState(true)
    const [voiceEnabled, setVoiceEnabled] = useState(true)
    const [currentETA, setCurrentETA] = useState(15)
    const [distanceRemaining, setDistanceRemaining] = useState(3.5)
    const [routeStatus, setRouteStatus] = useState<"normal" | "traffic" | "rerouting">("normal")

    const isPickup = order.status === "ACCEPTED" || order.status === "PREPARING"
    const destination = isPickup ? order.restaurant : { name: order.user.name, address: order.deliveryAddress }

    // Simulate live updates
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentETA(prev => Math.max(1, prev - 1))
            setDistanceRemaining(prev => Math.max(0.1, prev - 0.1))
        }, 30000) // Update every 30 seconds

        return () => clearInterval(interval)
    }, [])

    // Navigation steps
    const navigationSteps = [
        { instruction: "Head north on MG Road", distance: "500m", time: "2 min", active: true },
        { instruction: "Turn right onto Brigade Road", distance: "1.2km", time: "5 min", active: false },
        { instruction: "Continue straight past Forum Mall", distance: "800m", time: "3 min", active: false },
        { instruction: `Arrive at ${destination.name}`, distance: "-", time: "-", active: false, isDestination: true }
    ]

    const handleOpenMaps = () => {
        const address = isPickup ? order.restaurant.address : order.deliveryAddress
        window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}&travelmode=driving`, '_blank')
    }

    return (
        <div className="space-y-4 p-4">
            {/* Main Navigation Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden bg-gradient-to-br from-gray-900 to-gray-950 rounded-3xl border border-white/10"
            >
                {/* Header with Live Status */}
                <div className="p-4 border-b border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                                    isPickup 
                                        ? "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/30" 
                                        : "bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/30"
                                }`}
                            >
                                <Navigation className="w-6 h-6 text-white" />
                            </motion.div>
                            <div>
                                <h3 className="font-bold text-white">
                                    {isPickup ? "Navigating to Pickup" : "Navigating to Delivery"}
                                </h3>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <motion.span
                                        animate={{ opacity: [1, 0.5, 1] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                        className="flex items-center gap-1 text-xs text-emerald-400"
                                    >
                                        <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                                        Live Tracking
                                    </motion.span>
                                    {routeStatus === "traffic" && (
                                        <span className="text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                                            Heavy Traffic
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setVoiceEnabled(!voiceEnabled)}
                                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                                    voiceEnabled 
                                        ? "bg-blue-500/20 border-blue-500/30 text-blue-400" 
                                        : "bg-white/5 border-white/10 text-gray-400"
                                }`}
                            >
                                {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                            </button>
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 text-gray-400"
                            >
                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* ETA & Distance Display */}
                <div className="p-4 bg-white/5">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <motion.div
                                key={currentETA}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="text-3xl font-black text-white"
                            >
                                {currentETA}
                                <span className="text-lg font-bold text-gray-400 ml-1">min</span>
                            </motion.div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mt-1">ETA</p>
                        </div>
                        <div className="text-center border-x border-white/10">
                            <motion.div
                                key={distanceRemaining.toFixed(1)}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="text-3xl font-black text-white"
                            >
                                {distanceRemaining.toFixed(1)}
                                <span className="text-lg font-bold text-gray-400 ml-1">km</span>
                            </motion.div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mt-1">Distance</p>
                        </div>
                        <div className="text-center">
                            <div className="text-3xl font-black text-emerald-400">
                                ₹{Math.round((order as any).driverEarnings || 85)}
                            </div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mt-1">Earning</p>
                        </div>
                    </div>
                </div>

                {/* Expanded Content */}
                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            {/* Current Instruction */}
                            <div className="p-4 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-y border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                        <ArrowRight className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-white text-lg">{navigationSteps[0].instruction}</p>
                                        <p className="text-sm text-gray-400">In {navigationSteps[0].distance}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Upcoming Steps */}
                            <div className="p-4 space-y-3">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Upcoming</p>
                                {navigationSteps.slice(1).map((step, i) => (
                                    <div 
                                        key={i} 
                                        className={`flex items-center gap-3 p-3 rounded-xl ${
                                            step.isDestination ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-white/5"
                                        }`}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                            step.isDestination ? "bg-emerald-500/20" : "bg-white/10"
                                        }`}>
                                            {step.isDestination ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                            ) : (
                                                <span className="text-xs font-bold text-gray-400">{i + 2}</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className={`text-sm font-medium ${step.isDestination ? "text-emerald-400" : "text-gray-300"}`}>
                                                {step.instruction}
                                            </p>
                                        </div>
                                        {!step.isDestination && (
                                            <span className="text-xs text-gray-500">{step.distance}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Action Buttons */}
                <div className="p-4 border-t border-white/5 grid grid-cols-2 gap-3">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleOpenMaps}
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/30"
                    >
                        <ExternalLink className="w-5 h-5" />
                        <span>Open Maps</span>
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white font-bold py-3 px-4 rounded-xl border border-white/10"
                    >
                        <RefreshCw className="w-5 h-5" />
                        <span>Reroute</span>
                    </motion.button>
                </div>
            </motion.div>

            {/* Destination Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-4"
            >
                <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isPickup 
                            ? "bg-blue-500/20 border border-blue-500/30" 
                            : "bg-orange-500/20 border border-orange-500/30"
                    }`}>
                        <MapPin className={`w-5 h-5 ${isPickup ? "text-blue-400" : "text-orange-400"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold mb-1">
                            {isPickup ? "Pickup Location" : "Delivery Location"}
                        </p>
                        <h4 className="font-bold text-white text-lg truncate">{destination.name}</h4>
                        <p className="text-sm text-gray-400 truncate">{destination.address}</p>
                    </div>
                </div>

                {/* Contact Actions */}
                {!isPickup && (
                    <div className="flex gap-2 mt-4">
                        <button className="flex-1 flex items-center justify-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold py-2.5 rounded-xl border border-emerald-500/30">
                            <Phone className="w-4 h-4" />
                            <span className="text-sm">Call</span>
                        </button>
                        <button className="flex-1 flex items-center justify-center gap-2 bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[#25D366] font-bold py-2.5 rounded-xl border border-[#25D366]/30">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-sm">WhatsApp</span>
                        </button>
                    </div>
                )}
            </motion.div>

            {/* Route Info Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/10 p-4"
            >
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Route Info</p>
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white/5 rounded-xl p-3 text-center">
                        <Route className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                        <p className="text-sm font-bold text-white">Fastest</p>
                        <p className="text-[10px] text-gray-500">Route</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 text-center">
                        <TrendingUp className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                        <p className="text-sm font-bold text-white">Low</p>
                        <p className="text-[10px] text-gray-500">Traffic</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 text-center">
                        <Fuel className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                        <p className="text-sm font-bold text-white">₹{Math.round(distanceRemaining * 5)}</p>
                        <p className="text-[10px] text-gray-500">Est. Fuel</p>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
