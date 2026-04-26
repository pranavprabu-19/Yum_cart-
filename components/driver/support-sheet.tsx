"use client"

import { BottomSheet } from "./bottom-sheet"
import { Button } from "@/components/ui/button"
import { Phone, MessageCircle, AlertTriangle, FileQuestion, ChevronRight, Headphones, Clock, Shield, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

interface SupportSheetProps {
    isOpen: boolean
    onClose: () => void
}

export function SupportSheet({ isOpen, onClose }: SupportSheetProps) {

    const supportOptions = [
        {
            icon: AlertTriangle,
            label: "Emergency SOS",
            desc: "Accident, Safety Issue, or Breakdown",
            gradient: "from-red-500 to-rose-600",
            glow: "shadow-red-500/40",
            urgent: true
        },
        {
            icon: MessageCircle,
            label: "Live Chat",
            desc: "Order issues, earnings queries",
            gradient: "from-blue-500 to-indigo-600",
            glow: "shadow-blue-500/40"
        },
        {
            icon: Phone,
            label: "Request Callback",
            desc: "Speak to an agent directly",
            gradient: "from-emerald-500 to-green-600",
            glow: "shadow-emerald-500/40"
        },
        {
            icon: FileQuestion,
            label: "Help Center",
            desc: "FAQs, Tutorials & Guides",
            gradient: "from-orange-500 to-amber-600",
            glow: "shadow-orange-500/40"
        }
    ]

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            title="Partner Support"
            showClose={true}
        >
            <div className="space-y-4 pb-6">
                {/* Status Banner */}
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden bg-gradient-to-r from-blue-500/10 to-indigo-500/10 p-4 rounded-2xl border border-blue-500/20"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl" />
                    <div className="relative flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                            <Headphones className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-white">24/7 Premium Support</p>
                            <div className="flex items-center gap-2 mt-0.5">
                                <Clock className="w-3 h-3 text-blue-400" />
                                <span className="text-xs text-blue-400 font-medium">Wait time: ~2 mins</span>
                            </div>
                        </div>
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-3 h-3 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50"
                        />
                    </div>
                </motion.div>

                {/* Support Options */}
                {supportOptions.map((option, index) => (
                    <motion.button 
                        key={option.label}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-4 w-full p-4 bg-gray-900/80 rounded-2xl hover:bg-gray-800/80 transition-colors text-left border border-white/5 group relative overflow-hidden"
                    >
                        {/* Background Glow */}
                        <div className={`absolute -right-10 -top-10 w-24 h-24 bg-gradient-to-br ${option.gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
                        
                        <div className={`relative w-12 h-12 bg-gradient-to-br ${option.gradient} rounded-xl flex items-center justify-center shadow-lg ${option.glow}`}>
                            <option.icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-white">{option.label}</h3>
                                {option.urgent && (
                                    <span className="text-[9px] font-bold text-red-400 bg-red-500/20 px-1.5 py-0.5 rounded border border-red-500/30">
                                        URGENT
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">{option.desc}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors" />
                    </motion.button>
                ))}

                {/* Premium Badge */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center justify-center gap-2 mt-4"
                >
                    <Shield className="w-4 h-4 text-gray-600" />
                    <span className="text-[10px] text-gray-500 font-mono">
                        ID: DRV-8839 • YumCart Driver Premium
                    </span>
                </motion.div>
            </div>
        </BottomSheet>
    )
}
