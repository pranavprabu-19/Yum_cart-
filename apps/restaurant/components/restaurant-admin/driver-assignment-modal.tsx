"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Loader2, Phone, Star, MapPin, Truck, AlertCircle, CheckCircle2 } from "lucide-react"

interface Driver {
    id: string
    name: string
    phone: string
    rating: number
    totalDeliveries: number
    distance: number | null
    currentLat?: number | null
    currentLng?: number | null
}

interface DriverAssignmentModalProps {
    isOpen: boolean
    onClose: () => void
    orderId: string
    onDriverAssigned: () => void
}

export function DriverAssignmentModal({
    isOpen,
    onClose,
    orderId,
    onDriverAssigned
}: DriverAssignmentModalProps) {
    const [drivers, setDrivers] = useState<Driver[]>([])
    const [loading, setLoading] = useState(false)
    const [assigning, setAssigning] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const fetchAvailableDrivers = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await fetch(`/api/restaurant-admin/drivers/available?orderId=${orderId}`)
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type")
                let errorMessage = "Failed to fetch drivers"
                
                if (contentType && contentType.includes("application/json")) {
                    try {
                        const errorData = await response.json()
                        errorMessage = errorData.error || errorMessage
                    } catch {
                        errorMessage = `HTTP ${response.status}: ${response.statusText}`
                    }
                } else {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`
                }
                
                throw new Error(errorMessage)
            }

            const contentType = response.headers.get("content-type")
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("Server returned invalid response format")
            }

            const data = await response.json()
            setDrivers(data.drivers || [])
        } catch (err: unknown) {
            console.error("Error fetching drivers:", err)
            setError(err instanceof Error ? err.message : "Failed to load available drivers")
        } finally {
            setLoading(false)
        }
    }, [orderId])

    useEffect(() => {
        if (isOpen) {
            fetchAvailableDrivers()
        }
    }, [isOpen, fetchAvailableDrivers])

    const handleAssignDriver = async (driverId: string) => {
        setAssigning(driverId)
        setError(null)
        try {
            const response = await fetch("/api/restaurant-admin/orders/assign-driver", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, driverId })
            })

            if (!response.ok) {
                const contentType = response.headers.get("content-type")
                let errorMessage = "Failed to assign driver"
                
                if (contentType && contentType.includes("application/json")) {
                    try {
                        const errorData = await response.json()
                        errorMessage = errorData.error || errorMessage
                    } catch {
                        errorMessage = `HTTP ${response.status}: ${response.statusText}`
                    }
                } else {
                    errorMessage = `HTTP ${response.status}: ${response.statusText}`
                }
                
                throw new Error(errorMessage)
            }

            const contentType = response.headers.get("content-type")
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("Server returned invalid response format")
            }

            // Success - close modal and refresh
            onDriverAssigned()
            onClose()
        } catch (err: unknown) {
            console.error("Error assigning driver:", err)
            setError(err instanceof Error ? err.message : "Failed to assign driver")
        } finally {
            setAssigning(null)
        }
    }

    if (!isOpen) return null

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Assign Driver
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Select an available driver for this order
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mx-6 mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                                    {error}
                                </p>
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 text-orange-500 animate-spin mb-4" />
                                <p className="text-gray-500 dark:text-gray-400">
                                    Loading available drivers...
                                </p>
                            </div>
                        ) : drivers.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Truck className="w-12 h-12 text-gray-300 dark:text-gray-700 mb-4" />
                                <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    No drivers available
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-md">
                                    There are currently no verified drivers available. The order will be visible to drivers in their portal for self-acceptance.
                                </p>
                                <button
                                    onClick={fetchAvailableDrivers}
                                    className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
                                >
                                    Refresh
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {drivers.map((driver) => (
                                    <motion.div
                                        key={driver.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-4 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-orange-300 dark:hover:border-orange-700 transition-colors bg-gray-50 dark:bg-gray-800/50"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center border-2 border-orange-500/20">
                                                        <Truck className="w-6 h-6 text-orange-500" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-gray-900 dark:text-white">
                                                            {driver.name}
                                                        </h3>
                                                        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                                                            <div className="flex items-center gap-1">
                                                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                                                <span className="font-medium">{driver.rating.toFixed(1)}</span>
                                                            </div>
                                                            <span>•</span>
                                                            <span>{driver.totalDeliveries} deliveries</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                                    {driver.distance !== null ? (
                                                        <div className="flex items-center gap-1">
                                                            <MapPin className="w-4 h-4" />
                                                            <span>{driver.distance} km away</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-1">
                                                            <MapPin className="w-4 h-4" />
                                                            <span>Location unavailable</span>
                                                        </div>
                                                    )}
                                                    <a
                                                        href={`tel:${driver.phone}`}
                                                        className="flex items-center gap-1 hover:text-orange-500 transition-colors"
                                                    >
                                                        <Phone className="w-4 h-4" />
                                                        <span>{driver.phone}</span>
                                                    </a>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleAssignDriver(driver.id)}
                                                disabled={assigning === driver.id}
                                                className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
                                            >
                                                {assigning === driver.id ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Assigning...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        Assign
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {drivers.length > 0 && `${drivers.length} driver${drivers.length === 1 ? '' : 's'} available`}
                        </p>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors font-medium"
                        >
                            Cancel
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    )
}
