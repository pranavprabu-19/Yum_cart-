"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Store, MapPin, FileText, CreditCard, Clock, ChefHat,
    ArrowRight, ArrowLeft, Check, Loader2, Upload, AlertCircle
} from "lucide-react"
import { useRouter } from "next/navigation"

const steps = [
    { id: 1, title: "Basic Info", icon: Store },
    { id: 2, title: "Address", icon: MapPin },
    { id: 3, title: "Legal Docs", icon: FileText },
    { id: 4, title: "Payment", icon: CreditCard },
    { id: 5, title: "Operations", icon: Clock }
]

export default function RestaurantOnboardingPage() {
    const router = useRouter()
    const [currentStep, setCurrentStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    // Form data
    const [formData, setFormData] = useState({
        // Basic Info
        name: "",
        description: "",
        phone: "",
        email: "",
        website: "",
        cuisine: [] as string[],
        restaurantType: "RESTAURANT",

        // Address
        address: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
        latitude: 0,
        longitude: 0,
        deliveryRadius: 10,

        // Legal Documents
        gstin: "",
        panNumber: "",
        fssaiLicense: "",
        fssaiExpiry: "",
        tradeLicense: "",

        // Payment
        upiId: "",
        bankAccountName: "",
        bankAccountNo: "",
        bankName: "",
        bankIfsc: "",
        bankBranch: "",

        // Operations
        openTime: "09:00",
        closeTime: "22:00",
        workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        avgPrepTime: 30,
        minOrderAmount: 100,
        hasDineIn: false,
        hasTakeaway: true,
        hasDelivery: true
    })

    const updateFormData = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const cuisineOptions = [
        "Indian", "Chinese", "Italian", "Mexican", "Thai", "Japanese",
        "American", "Mediterranean", "Korean", "Vietnamese", "Continental",
        "South Indian", "North Indian", "Street Food", "Desserts", "Beverages"
    ]

    const stateOptions = [
        "Andhra Pradesh", "Karnataka", "Kerala", "Tamil Nadu", "Telangana",
        "Maharashtra", "Gujarat", "Rajasthan", "Delhi", "Uttar Pradesh",
        "West Bengal", "Bihar", "Madhya Pradesh", "Punjab", "Haryana"
    ]

    const nextStep = () => {
        if (currentStep < 5) setCurrentStep(prev => prev + 1)
    }

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(prev => prev - 1)
    }

    const handleSubmit = async () => {
        setLoading(true)
        setError("")

        try {
            const response = await fetch("/api/restaurant-admin/onboarding", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to register restaurant")
            }

            // Redirect to dashboard
            router.push("/restaurant-admin")

        } catch (err: any) {
            setError(err.message || "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Restaurant Name *
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => updateFormData("name", e.target.value)}
                                placeholder="Enter restaurant name"
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => updateFormData("description", e.target.value)}
                                placeholder="Tell customers about your restaurant..."
                                rows={3}
                                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Phone *
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => updateFormData("phone", e.target.value)}
                                    placeholder="+91 98765 43210"
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => updateFormData("email", e.target.value)}
                                    placeholder="restaurant@example.com"
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Cuisine Types *
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {cuisineOptions.map((cuisine) => (
                                    <button
                                        key={cuisine}
                                        type="button"
                                        onClick={() => {
                                            const newCuisines = formData.cuisine.includes(cuisine)
                                                ? formData.cuisine.filter(c => c !== cuisine)
                                                : [...formData.cuisine, cuisine]
                                            updateFormData("cuisine", newCuisines)
                                        }}
                                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${formData.cuisine.includes(cuisine)
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                                            }`}
                                    >
                                        {cuisine}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Restaurant Type
                            </label>
                            <select
                                value={formData.restaurantType}
                                onChange={(e) => updateFormData("restaurantType", e.target.value)}
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            >
                                <option value="RESTAURANT">Restaurant</option>
                                <option value="CAFE">Cafe</option>
                                <option value="BAKERY">Bakery</option>
                                <option value="CLOUD_KITCHEN">Cloud Kitchen</option>
                            </select>
                        </div>
                    </div>
                )

            case 2:
                return (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Street Address *
                            </label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => updateFormData("address", e.target.value)}
                                placeholder="123 Main Street"
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Landmark / Floor (Optional)
                            </label>
                            <input
                                type="text"
                                value={formData.addressLine2}
                                onChange={(e) => updateFormData("addressLine2", e.target.value)}
                                placeholder="Near City Mall, 2nd Floor"
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    City *
                                </label>
                                <input
                                    type="text"
                                    value={formData.city}
                                    onChange={(e) => updateFormData("city", e.target.value)}
                                    placeholder="Bangalore"
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    State *
                                </label>
                                <select
                                    value={formData.state}
                                    onChange={(e) => updateFormData("state", e.target.value)}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                >
                                    <option value="">Select State</option>
                                    {stateOptions.map(state => (
                                        <option key={state} value={state}>{state}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    PIN Code *
                                </label>
                                <input
                                    type="text"
                                    value={formData.pincode}
                                    onChange={(e) => updateFormData("pincode", e.target.value)}
                                    placeholder="560001"
                                    maxLength={6}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Delivery Radius (km)
                                </label>
                                <input
                                    type="number"
                                    value={formData.deliveryRadius}
                                    onChange={(e) => updateFormData("deliveryRadius", Number(e.target.value))}
                                    min={1}
                                    max={50}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                        </div>
                    </div>
                )

            case 3:
                return (
                    <div className="space-y-6">
                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                            <p className="text-sm text-amber-800 dark:text-amber-200">
                                <strong>Note:</strong> These documents are required for legal compliance. FSSAI license is mandatory for all food businesses in India.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                GSTIN (GST Number)
                            </label>
                            <input
                                type="text"
                                value={formData.gstin}
                                onChange={(e) => updateFormData("gstin", e.target.value.toUpperCase())}
                                placeholder="27AABCU9603R1ZM"
                                maxLength={15}
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                            />
                            <p className="text-xs text-gray-500 mt-1">Required if annual turnover exceeds ₹20 lakhs</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                PAN Number *
                            </label>
                            <input
                                type="text"
                                value={formData.panNumber}
                                onChange={(e) => updateFormData("panNumber", e.target.value.toUpperCase())}
                                placeholder="ABCDE1234F"
                                maxLength={10}
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    FSSAI License Number *
                                </label>
                                <input
                                    type="text"
                                    value={formData.fssaiLicense}
                                    onChange={(e) => updateFormData("fssaiLicense", e.target.value)}
                                    placeholder="12345678901234"
                                    maxLength={14}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    FSSAI Expiry Date *
                                </label>
                                <input
                                    type="date"
                                    value={formData.fssaiExpiry}
                                    onChange={(e) => updateFormData("fssaiExpiry", e.target.value)}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Trade License (Optional)
                            </label>
                            <input
                                type="text"
                                value={formData.tradeLicense}
                                onChange={(e) => updateFormData("tradeLicense", e.target.value)}
                                placeholder="Municipal trade license number"
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            />
                        </div>
                    </div>
                )

            case 4:
                return (
                    <div className="space-y-6">
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                            <p className="text-sm text-emerald-800 dark:text-emerald-200">
                                <strong>UPI Payment:</strong> Customers can pay directly to your UPI ID. QR codes will be auto-generated on invoices.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                UPI ID *
                            </label>
                            <input
                                type="text"
                                value={formData.upiId}
                                onChange={(e) => updateFormData("upiId", e.target.value)}
                                placeholder="yourname@paytm"
                                className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                required
                            />
                        </div>

                        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                            <h4 className="font-bold text-gray-900 dark:text-white mb-4">Bank Account Details</h4>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Account Holder Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.bankAccountName}
                                        onChange={(e) => updateFormData("bankAccountName", e.target.value)}
                                        placeholder="As per bank records"
                                        className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Account Number *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankAccountNo}
                                            onChange={(e) => updateFormData("bankAccountNo", e.target.value)}
                                            placeholder="1234567890"
                                            className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            IFSC Code *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankIfsc}
                                            onChange={(e) => updateFormData("bankIfsc", e.target.value.toUpperCase())}
                                            placeholder="SBIN0001234"
                                            maxLength={11}
                                            className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bank Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankName}
                                            onChange={(e) => updateFormData("bankName", e.target.value)}
                                            placeholder="State Bank of India"
                                            className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Branch
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bankBranch}
                                            onChange={(e) => updateFormData("bankBranch", e.target.value)}
                                            placeholder="MG Road Branch"
                                            className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )

            case 5:
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Opening Time
                                </label>
                                <input
                                    type="time"
                                    value={formData.openTime}
                                    onChange={(e) => updateFormData("openTime", e.target.value)}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Closing Time
                                </label>
                                <input
                                    type="time"
                                    value={formData.closeTime}
                                    onChange={(e) => updateFormData("closeTime", e.target.value)}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Working Days
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => {
                                            const newDays = formData.workingDays.includes(day)
                                                ? formData.workingDays.filter(d => d !== day)
                                                : [...formData.workingDays, day]
                                            updateFormData("workingDays", newDays)
                                        }}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${formData.workingDays.includes(day)
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                                            }`}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Avg. Preparation Time (mins)
                                </label>
                                <input
                                    type="number"
                                    value={formData.avgPrepTime}
                                    onChange={(e) => updateFormData("avgPrepTime", Number(e.target.value))}
                                    min={5}
                                    max={120}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Minimum Order (₹)
                                </label>
                                <input
                                    type="number"
                                    value={formData.minOrderAmount}
                                    onChange={(e) => updateFormData("minOrderAmount", Number(e.target.value))}
                                    min={0}
                                    className="w-full h-12 px-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                Service Options
                            </label>
                            <div className="space-y-3">
                                {[
                                    { key: "hasDelivery", label: "Delivery", desc: "Allow food delivery" },
                                    { key: "hasTakeaway", label: "Takeaway", desc: "Allow customer pickup" },
                                    { key: "hasDineIn", label: "Dine-in", desc: "Allow eating at restaurant" }
                                ].map((option) => (
                                    <label key={option.key} className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData[option.key as keyof typeof formData] as boolean}
                                            onChange={(e) => updateFormData(option.key, e.target.checked)}
                                            className="w-5 h-5 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                                        />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{option.label}</p>
                                            <p className="text-xs text-gray-500">{option.desc}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                )
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8">
            <div className="max-w-2xl mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Store className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Register Your Restaurant</h1>
                    <p className="text-gray-500 mt-1">Complete all steps to start receiving orders</p>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-between mb-8">
                    {steps.map((step, index) => {
                        const isCompleted = currentStep > step.id
                        const isCurrent = currentStep === step.id
                        const StepIcon = step.icon

                        return (
                            <div key={step.id} className="flex items-center">
                                <div className={`flex flex-col items-center ${index < steps.length - 1 ? "flex-1" : ""}`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isCompleted ? "bg-emerald-500 text-white" :
                                            isCurrent ? "bg-emerald-500 text-white ring-4 ring-emerald-500/30" :
                                                "bg-gray-200 dark:bg-gray-800 text-gray-400"
                                        }`}>
                                        {isCompleted ? <Check className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                                    </div>
                                    <span className={`text-xs mt-1 font-medium ${isCurrent ? "text-emerald-600" : "text-gray-400"
                                        }`}>
                                        {step.title}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-1 mx-2 rounded ${isCompleted ? "bg-emerald-500" : "bg-gray-200 dark:bg-gray-800"
                                        }`} />
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* Form Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                        >
                            {renderStepContent()}
                        </motion.div>
                    </AnimatePresence>

                    {error && (
                        <div className="mt-4 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 text-sm">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                        <button
                            onClick={prevStep}
                            disabled={currentStep === 1}
                            className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 font-medium disabled:opacity-50"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </button>

                        {currentStep < 5 ? (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={nextStep}
                                className="flex items-center gap-2 px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600"
                            >
                                Next
                                <ArrowRight className="w-4 h-4" />
                            </motion.button>
                        ) : (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Registering...
                                    </>
                                ) : (
                                    <>
                                        <Check className="w-4 h-4" />
                                        Complete Registration
                                    </>
                                )}
                            </motion.button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
