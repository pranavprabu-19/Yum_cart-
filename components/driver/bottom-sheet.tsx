"use client"

import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { ReactNode } from "react"

interface BottomSheetProps {
    isOpen: boolean
    onClose?: () => void
    children: ReactNode
    title?: string
    showClose?: boolean
}

export function BottomSheet({ isOpen, onClose, children, title, showClose = true }: BottomSheetProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Premium Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-40"
                    />

                    {/* Premium Sheet */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 30, stiffness: 350 }}
                        className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-gray-900 to-gray-950 backdrop-blur-2xl rounded-t-[32px] z-50 p-6 shadow-2xl max-h-[90vh] overflow-y-auto border-t border-white/10"
                    >
                        {/* Premium Drag Handle */}
                        <div className="relative w-16 h-1.5 mx-auto mb-6">
                            <div className="absolute inset-0 bg-gradient-to-r from-gray-700 via-gray-500 to-gray-700 rounded-full" />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-full" />
                        </div>

                        {/* Top Glow Line */}
                        <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                        {(title || showClose) && (
                            <div className="flex items-center justify-between mb-6">
                                {title && (
                                    <h2 className="text-xl font-black text-white tracking-tight">{title}</h2>
                                )}
                                {showClose && onClose && (
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={onClose}
                                        className="w-10 h-10 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center border border-white/10 transition-colors"
                                    >
                                        <X className="w-5 h-5 text-gray-400" />
                                    </motion.button>
                                )}
                            </div>
                        )}

                        <div className="pb-safe-area">
                            {children}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
