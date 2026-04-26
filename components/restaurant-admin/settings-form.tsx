"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
    Store, MapPin, FileText, CreditCard, Clock, Settings, Save,
    AlertCircle, CheckCircle, Loader2, Power, PowerOff
} from "lucide-react"
import { Button } from "@/components/ui/button"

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

interface Props {
    restaurant: RestaurantData
}

export function RestaurantSettingsForm({ restaurant }: Props) {
    const [mounted, setMounted] = useState(false)
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState("")
    const [activeTab, setActiveTab] = useState<"basic" | "payment" | "legal" | "operations">("basic")

    const [formData, setFormData] = useState<RestaurantData>(restaurant)
    const [isOpen, setIsOpen] = useState(restaurant.isOpen)
    const [toggling, setToggling] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const updateFormData = (field: keyof RestaurantData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const toggleRestaurantStatus = async () => {
        setToggling(true)
        try {
            const response = await fetch("/api/restaurant-admin/toggle-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ restaurantId: restaurant.id, isOpen: !isOpen })
            })
            if (response.ok) {
                setIsOpen(!isOpen)
                updateFormData("isOpen", !isOpen)
            }
        } catch (error) {
            console.error("Failed to toggle status:", error)
        } finally {
            setToggling(false)
        }
    }

    const handleSave = async () => {
        setLoading(true)
        setError("")
        setSaved(false)

        try {
            const response = await fetch("/api/restaurant-admin/settings/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    restaurantId: restaurant.id,
                    ...formData
                })
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || "Failed to update settings")
            }

            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        } catch (err: any) {
            setError(err.message || "Failed to save settings")
        } finally {
            setLoading(false)
        }
    }

    const tabs = [
        { id: "basic" as const, label: "Basic Info", icon: Store },
        { id: "payment" as const, label: "Payment", icon: CreditCard },
        { id: "legal" as const, label: "Legal & Tax", icon: FileText },
        { id: "operations" as const, label: "Operations", icon: Clock }
    ]

    const workingDaysList = formData.workingDays.split(",").map(d => d.trim())

    const toggleWorkingDay = (day: string) => {
        const days = workingDaysList.includes(day)
            ? workingDaysList.filter(d => d !== day)
            : [...workingDaysList, day]
        updateFormData("workingDays", days.join(","))
    }

    return (
        <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Restaurant Settings
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Manage your restaurant information and preferences
                        </p>
                    </div>

                    {/* Status Toggle */}
                    <Button
                        onClick={toggleRestaurantStatus}
                        disabled={toggling}
                        variant={isOpen ? "default" : "outline"}
                        className="gap-2"
                    >
                        {toggling ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isOpen ? (
                            <>
                                <Power className="w-4 h-4" />
                                Open
                            </>
                        ) : (
                            <>
                                <PowerOff className="w-4 h-4" />
                                Closed
                            </>
                        )}
                    </Button>
                </div>

                {/* Tabs */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-200 dark:border-gray-700 flex gap-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                                activeTab === tab.id
                                    ? "bg-orange-500 text-white"
                                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Form Content */}
                <motion.div
                    initial={mounted ? { opacity: 0, y: 20 } : false}
                    animate={mounted ? { opacity: 1, y: 0 } : false}
                    className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                >
                    {/* Basic Info Tab */}
                    {activeTab === "basic" && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Basic Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Restaurant Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => updateFormData("name", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => updateFormData("description", e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Phone *
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => updateFormData("phone", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => updateFormData("email", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Website
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.website}
                                        onChange={(e) => updateFormData("website", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Address *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address}
                                        onChange={(e) => updateFormData("address", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Address Line 2
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.addressLine2}
                                        onChange={(e) => updateFormData("addressLine2", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.city}
                                        onChange={(e) => updateFormData("city", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.state}
                                        onChange={(e) => updateFormData("state", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Pincode
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.pincode}
                                        onChange={(e) => updateFormData("pincode", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Cuisine
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.cuisine}
                                        onChange={(e) => updateFormData("cuisine", e.target.value)}
                                        placeholder="Indian, Chinese, Italian..."
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Payment Tab */}
                    {activeTab === "payment" && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Payment Settings
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        UPI ID *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.upiId}
                                        onChange={(e) => updateFormData("upiId", e.target.value)}
                                        placeholder="merchant@paytm"
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bank Account Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankAccountName}
                                            onChange={(e) => updateFormData("bankAccountName", e.target.value)}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Account Number
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankAccountNo}
                                            onChange={(e) => updateFormData("bankAccountNo", e.target.value)}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bank Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankName}
                                            onChange={(e) => updateFormData("bankName", e.target.value)}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            IFSC Code
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankIfsc}
                                            onChange={(e) => updateFormData("bankIfsc", e.target.value.toUpperCase())}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Branch Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankBranch}
                                            onChange={(e) => updateFormData("bankBranch", e.target.value)}
                                            className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Legal Tab */}
                    {activeTab === "legal" && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Legal & Tax Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        GSTIN
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.gstin}
                                        onChange={(e) => updateFormData("gstin", e.target.value.toUpperCase())}
                                        placeholder="29AABCU9603R1ZM"
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        PAN Number
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.panNumber}
                                        onChange={(e) => updateFormData("panNumber", e.target.value.toUpperCase())}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        FSSAI License Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.fssaiLicense}
                                        onChange={(e) => updateFormData("fssaiLicense", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Operations Tab */}
                    {activeTab === "operations" && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Operations Settings
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Opening Time *
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.openTime}
                                        onChange={(e) => updateFormData("openTime", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Closing Time *
                                    </label>
                                    <input
                                        type="time"
                                        value={formData.closeTime}
                                        onChange={(e) => updateFormData("closeTime", e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Working Days
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                                            <button
                                                key={day}
                                                type="button"
                                                onClick={() => toggleWorkingDay(day)}
                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                    workingDaysList.includes(day)
                                                        ? "bg-orange-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                                                }`}
                                            >
                                                {day}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Avg Preparation Time (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.avgPrepTime}
                                        onChange={(e) => updateFormData("avgPrepTime", parseInt(e.target.value) || 30)}
                                        min={5}
                                        max={120}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Min Order Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.minOrderAmount}
                                        onChange={(e) => updateFormData("minOrderAmount", parseFloat(e.target.value) || 100)}
                                        min={0}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Max Order Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.maxOrderAmount || ""}
                                        onChange={(e) => updateFormData("maxOrderAmount", e.target.value ? parseFloat(e.target.value) : null)}
                                        min={0}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Delivery Radius (km)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.deliveryRadius}
                                        onChange={(e) => updateFormData("deliveryRadius", parseFloat(e.target.value) || 10)}
                                        min={1}
                                        max={50}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.autoAcceptOrders}
                                        onChange={(e) => updateFormData("autoAcceptOrders", e.target.checked)}
                                        className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Auto-accept orders
                                    </span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.hasDineIn}
                                        onChange={(e) => updateFormData("hasDineIn", e.target.checked)}
                                        className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Dine-in available
                                    </span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.hasTakeaway}
                                        onChange={(e) => updateFormData("hasTakeaway", e.target.checked)}
                                        className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Takeaway available
                                    </span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.hasDelivery}
                                        onChange={(e) => updateFormData("hasDelivery", e.target.checked)}
                                        className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Delivery available
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Error/Success Messages */}
                    {error && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
                            <AlertCircle className="w-5 h-5" />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    {saved && (
                        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-400">
                            <CheckCircle className="w-5 h-5" />
                            <span className="text-sm">Settings saved successfully!</span>
                        </div>
                    )}

                    {/* Save Button */}
                    <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </motion.div>
        </div>
    )
}
