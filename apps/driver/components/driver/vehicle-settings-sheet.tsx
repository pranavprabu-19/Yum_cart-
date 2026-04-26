"use client"

import { useEffect, useState } from "react"
import { BottomSheet } from "./bottom-sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Bike, Car, Truck, Zap, Check, Sparkles } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { updateDriverVehicle } from "@/app/actions/driver"
import { FeedbackBanner } from "@yum-cart/ui"

interface VehicleSettingsSheetProps {
    isOpen: boolean
    onClose: () => void
    currentVehicle?: {
        type: "BIKE" | "SCOOTER" | "CAR" | "EV"
        plateNumber: string
    }
}

export function VehicleSettingsSheet({ isOpen, onClose, currentVehicle }: VehicleSettingsSheetProps) {
    const [vehicleType, setVehicleType] = useState<"BIKE" | "SCOOTER" | "CAR" | "EV">(currentVehicle?.type || "BIKE")
    const [plateNumber, setPlateNumber] = useState(currentVehicle?.plateNumber || "")
    const [loading, setLoading] = useState(false)
    const [feedback, setFeedback] = useState<{ variant: "success" | "error"; message: string } | null>(null)

    useEffect(() => {
        setVehicleType(currentVehicle?.type || "BIKE")
        setPlateNumber(currentVehicle?.plateNumber || "")
    }, [currentVehicle?.plateNumber, currentVehicle?.type, isOpen])

    const handleSave = async () => {
        setFeedback(null)
        if (!plateNumber.trim()) {
            setFeedback({ variant: "error", message: "Please enter a valid vehicle plate number." })
            return
        }

        setLoading(true)
        try {
            const result = await updateDriverVehicle({
                type: vehicleType,
                plateNumber
            })

            if (result?.error) {
                setFeedback({ variant: "error", message: result.error })
                return
            }

            setFeedback({ variant: "success", message: "Vehicle details updated." })
            setTimeout(() => {
                onClose()
            }, 700)
        } finally {
            setLoading(false)
        }
    }

    const vehicleOptions = [
        { type: "BIKE" as const, icon: Bike, label: "Bike", gradient: "from-blue-500 to-indigo-600" },
        { type: "SCOOTER" as const, icon: Zap, label: "E-Bike", gradient: "from-emerald-500 to-green-600" },
        { type: "CAR" as const, icon: Car, label: "Car", gradient: "from-purple-500 to-pink-600" },
        { type: "EV" as const, icon: Truck, label: "Other", gradient: "from-orange-500 to-red-600" }
    ]

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            title="Vehicle Settings"
            showClose={true}
        >
            <div className="space-y-6 pb-6">
                {/* Vehicle Type Selection */}
                <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Select Vehicle Type
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                        {vehicleOptions.map((option) => (
                            <motion.button
                                key={option.type}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setVehicleType(option.type)}
                                className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all overflow-hidden ${
                                    vehicleType === option.type
                                        ? "border-orange-500/50 bg-orange-500/10"
                                        : "border-white/5 bg-gray-900/80 hover:border-white/10"
                                }`}
                            >
                                {/* Selected Indicator */}
                                <AnimatePresence>
                                    {vehicleType === option.type && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            exit={{ scale: 0 }}
                                            className="absolute top-1 right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center"
                                        >
                                            <Check className="w-3 h-3 text-white" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                    vehicleType === option.type 
                                        ? `bg-gradient-to-br ${option.gradient} shadow-lg` 
                                        : "bg-gray-800"
                                }`}>
                                    <option.icon className={`w-5 h-5 ${
                                        vehicleType === option.type ? "text-white" : "text-gray-400"
                                    }`} />
                                </div>
                                <span className={`text-[10px] font-bold ${
                                    vehicleType === option.type ? "text-white" : "text-gray-400"
                                }`}>
                                    {option.label}
                                </span>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Plate Number Input */}
                <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Vehicle Plate Number
                    </label>
                    <div className="relative">
                        <Input
                            value={plateNumber}
                            onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                            placeholder="KA 01 AB 1234"
                            className="h-14 text-lg font-mono uppercase tracking-widest text-center bg-gray-900/80 border-white/10 text-white placeholder:text-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50"
                        />
                        {plateNumber && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="absolute right-3 top-1/2 -translate-y-1/2"
                            >
                                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center border border-emerald-500/30">
                                    <Check className="w-4 h-4 text-emerald-400" />
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* Save Button */}
                {feedback && (
                    <FeedbackBanner
                        variant={feedback.variant}
                        message={feedback.message}
                        className={feedback.variant === "error"
                            ? "border-red-500/20 bg-red-500/10 text-red-200"
                            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                        }
                    />
                )}

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSave}
                    disabled={loading}
                    className="relative w-full h-14 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl font-bold text-white shadow-lg shadow-orange-500/30 overflow-hidden disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {/* Shimmer Effect */}
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                    />
                    
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Updating...</span>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="save"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2"
                            >
                                <Sparkles className="w-5 h-5" />
                                <span>Save Vehicle Details</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.button>
            </div>
        </BottomSheet>
    )
}
