"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Zap, Bell, Volume2 } from "lucide-react"

interface OrderNotificationProps {
    hasNewOrder: boolean
    orderCount: number
    isPriority?: boolean
    onDismiss?: () => void
}

// Sound effects configuration
const SOUNDS = {
    newOrder: "/sounds/new-order.mp3",
    priorityOrder: "/sounds/priority-order.mp3",
    reminder: "/sounds/reminder.mp3"
}

export function OrderNotification({
    hasNewOrder,
    orderCount,
    isPriority = false,
    onDismiss
}: OrderNotificationProps) {
    const [soundEnabled, setSoundEnabled] = useState(true)
    const [hasPlayed, setHasPlayed] = useState(false)

    // Play notification sound
    const playSound = useCallback((type: keyof typeof SOUNDS) => {
        if (!soundEnabled) return

        try {
            // Create audio context for better mobile support
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext
            const audioCtx = new AudioContext()

            // Simple beep sound as fallback
            const oscillator = audioCtx.createOscillator()
            const gainNode = audioCtx.createGain()

            oscillator.connect(gainNode)
            gainNode.connect(audioCtx.destination)

            // Different tones for different notification types
            if (type === "priorityOrder") {
                oscillator.frequency.value = 880 // Higher pitch for priority
                oscillator.type = "sine"
            } else {
                oscillator.frequency.value = 660
                oscillator.type = "sine"
            }

            gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)

            oscillator.start(audioCtx.currentTime)
            oscillator.stop(audioCtx.currentTime + 0.5)

            // Play a second beep for priority orders
            if (type === "priorityOrder") {
                setTimeout(() => {
                    const osc2 = audioCtx.createOscillator()
                    const gain2 = audioCtx.createGain()
                    osc2.connect(gain2)
                    gain2.connect(audioCtx.destination)
                    osc2.frequency.value = 1100
                    osc2.type = "sine"
                    gain2.gain.setValueAtTime(0.3, audioCtx.currentTime)
                    gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)
                    osc2.start(audioCtx.currentTime)
                    osc2.stop(audioCtx.currentTime + 0.3)
                }, 200)
            }
        } catch (error) {
            console.warn("Audio playback failed:", error)
        }
    }, [soundEnabled])

    // Trigger haptic feedback
    const triggerHaptic = useCallback((pattern: "light" | "medium" | "heavy") => {
        if (!navigator.vibrate) return

        switch (pattern) {
            case "light":
                navigator.vibrate(50)
                break
            case "medium":
                navigator.vibrate([50, 50, 50])
                break
            case "heavy":
                navigator.vibrate([100, 50, 100, 50, 100])
                break
        }
    }, [])

    // Handle new order notification
    useEffect(() => {
        if (hasNewOrder && !hasPlayed) {
            // Play sound
            playSound(isPriority ? "priorityOrder" : "newOrder")
            
            // Trigger haptic
            triggerHaptic(isPriority ? "heavy" : "medium")
            
            setHasPlayed(true)
        }

        if (!hasNewOrder) {
            setHasPlayed(false)
        }
    }, [hasNewOrder, isPriority, hasPlayed, playSound, triggerHaptic])

    // Reminder notification every 15 seconds if order not accepted
    useEffect(() => {
        if (!hasNewOrder) return

        const reminderInterval = setInterval(() => {
            playSound("reminder")
            triggerHaptic("light")
        }, 15000)

        return () => clearInterval(reminderInterval)
    }, [hasNewOrder, playSound, triggerHaptic])

    return (
        <>
            {/* Full Screen Flash Animation for new orders */}
            <AnimatePresence>
                {hasNewOrder && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.3, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className={`fixed inset-0 z-40 pointer-events-none ${
                            isPriority ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                    />
                )}
            </AnimatePresence>

            {/* Floating Notification Banner */}
            <AnimatePresence>
                {hasNewOrder && (
                    <motion.div
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="fixed top-20 left-4 right-4 z-50 max-w-md mx-auto"
                    >
                        <motion.div
                            animate={isPriority ? { 
                                scale: [1, 1.02, 1],
                                boxShadow: [
                                    "0 0 20px rgba(245, 158, 11, 0.3)",
                                    "0 0 40px rgba(245, 158, 11, 0.5)",
                                    "0 0 20px rgba(245, 158, 11, 0.3)"
                                ]
                            } : {}}
                            transition={{ duration: 1, repeat: Infinity }}
                            className={`rounded-2xl p-4 flex items-center gap-3 ${
                                isPriority 
                                    ? "bg-gradient-to-r from-amber-600 to-orange-600 shadow-lg shadow-amber-500/30" 
                                    : "bg-gradient-to-r from-emerald-600 to-green-600 shadow-lg shadow-emerald-500/30"
                            }`}
                        >
                            <motion.div
                                animate={{ rotate: [0, 10, -10, 0] }}
                                transition={{ duration: 0.5, repeat: Infinity }}
                                className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center"
                            >
                                {isPriority ? (
                                    <Zap className="w-6 h-6 text-white fill-white" />
                                ) : (
                                    <Bell className="w-6 h-6 text-white" />
                                )}
                            </motion.div>
                            
                            <div className="flex-1">
                                <h4 className="font-bold text-white text-lg">
                                    {isPriority ? "Priority Order!" : "New Order Available"}
                                </h4>
                                <p className="text-white/80 text-sm">
                                    {orderCount > 1 
                                        ? `${orderCount} orders waiting for you`
                                        : "Swipe below to accept"
                                    }
                                </p>
                            </div>

                            {/* Sound Toggle */}
                            <button
                                onClick={() => setSoundEnabled(!soundEnabled)}
                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                                    soundEnabled ? "bg-white/20" : "bg-white/10"
                                }`}
                            >
                                <Volume2 className={`w-5 h-5 ${soundEnabled ? "text-white" : "text-white/50"}`} />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Pulsing Indicator in Corner */}
            <AnimatePresence>
                {hasNewOrder && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="fixed top-4 right-4 z-50"
                    >
                        <motion.div
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className={`w-4 h-4 rounded-full ${
                                isPriority ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                        />
                        <motion.div
                            animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className={`absolute inset-0 rounded-full ${
                                isPriority ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

// Hook for using order notifications
export function useOrderNotifications() {
    const [hasNewOrder, setHasNewOrder] = useState(false)
    const [orderCount, setOrderCount] = useState(0)
    const [isPriority, setIsPriority] = useState(false)

    const showNotification = useCallback((count: number, priority: boolean = false) => {
        setOrderCount(count)
        setIsPriority(priority)
        setHasNewOrder(true)
    }, [])

    const dismissNotification = useCallback(() => {
        setHasNewOrder(false)
    }, [])

    return {
        hasNewOrder,
        orderCount,
        isPriority,
        showNotification,
        dismissNotification
    }
}
