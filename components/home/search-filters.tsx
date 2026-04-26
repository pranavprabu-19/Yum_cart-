"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
    Search, SlidersHorizontal, X, Star, Clock, Truck, 
    Leaf, Flame, DollarSign, ChevronDown, Check
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

interface SearchFiltersProps {
    onSearch?: (query: string) => void
    onFilterChange?: (filters: FilterState) => void
}

interface FilterState {
    cuisine: string[]
    priceRange: string
    rating: number | null
    dietary: string[]
    sortBy: string
    deliveryTime: string | null
}

const cuisines = [
    "All", "Indian", "Chinese", "Italian", "Mexican", "Thai", 
    "Japanese", "American", "Mediterranean", "Korean", "Vietnamese"
]

const priceRanges = [
    { label: "Any", value: "" },
    { label: "₹", value: "budget", desc: "Under ₹200" },
    { label: "₹₹", value: "moderate", desc: "₹200-500" },
    { label: "₹₹₹", value: "premium", desc: "Above ₹500" }
]

const dietaryOptions = [
    { label: "Veg Only", value: "veg", icon: Leaf, color: "text-green-500" },
    { label: "Non-Veg", value: "nonveg", icon: Flame, color: "text-red-500" },
    { label: "Vegan", value: "vegan", icon: Leaf, color: "text-emerald-500" }
]

const sortOptions = [
    { label: "Relevance", value: "relevance" },
    { label: "Rating", value: "rating" },
    { label: "Delivery Time", value: "delivery_time" },
    { label: "Distance", value: "distance" },
    { label: "Price: Low to High", value: "price_asc" },
    { label: "Price: High to Low", value: "price_desc" }
]

const deliveryTimes = [
    { label: "Any", value: "" },
    { label: "Under 20 min", value: "20" },
    { label: "Under 30 min", value: "30" },
    { label: "Under 45 min", value: "45" }
]

export function SearchFilters({ onSearch, onFilterChange }: SearchFiltersProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    
    const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "")
    const [showFilters, setShowFilters] = useState(false)
    const [filters, setFilters] = useState<FilterState>({
        cuisine: [],
        priceRange: "",
        rating: null,
        dietary: [],
        sortBy: "relevance",
        deliveryTime: null
    })

    const activeFilterCount = [
        filters.cuisine.length > 0,
        filters.priceRange !== "",
        filters.rating !== null,
        filters.dietary.length > 0,
        filters.sortBy !== "relevance",
        filters.deliveryTime !== null
    ].filter(Boolean).length

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        onSearch?.(searchQuery)
        updateURL()
    }

    const updateFilter = (key: keyof FilterState, value: any) => {
        const newFilters = { ...filters, [key]: value }
        setFilters(newFilters)
        onFilterChange?.(newFilters)
    }

    const toggleArrayFilter = (key: "cuisine" | "dietary", value: string) => {
        const current = filters[key]
        const newValue = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value]
        updateFilter(key, newValue)
    }

    const clearFilters = () => {
        const cleared: FilterState = {
            cuisine: [],
            priceRange: "",
            rating: null,
            dietary: [],
            sortBy: "relevance",
            deliveryTime: null
        }
        setFilters(cleared)
        onFilterChange?.(cleared)
    }

    const updateURL = () => {
        const params = new URLSearchParams()
        if (searchQuery) params.set("q", searchQuery)
        if (filters.cuisine.length) params.set("cuisine", filters.cuisine.join(","))
        if (filters.priceRange) params.set("price", filters.priceRange)
        if (filters.rating) params.set("rating", filters.rating.toString())
        if (filters.dietary.length) params.set("dietary", filters.dietary.join(","))
        if (filters.sortBy !== "relevance") params.set("sort", filters.sortBy)
        if (filters.deliveryTime) params.set("time", filters.deliveryTime)
        
        router.push(`/?${params.toString()}`)
    }

    return (
        <div className="space-y-4">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search restaurants, cuisines, or dishes..."
                    className="w-full h-14 pl-12 pr-32 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors ${
                            showFilters || activeFilterCount > 0
                                ? "bg-orange-500 text-white"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        <span className="hidden sm:inline">Filters</span>
                        {activeFilterCount > 0 && (
                            <span className="w-5 h-5 bg-white text-orange-500 text-xs font-bold rounded-full flex items-center justify-center">
                                {activeFilterCount}
                            </span>
                        )}
                    </motion.button>
                </div>
            </form>

            {/* Quick Dietary Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {dietaryOptions.map((option) => {
                    const isActive = filters.dietary.includes(option.value)
                    return (
                        <motion.button
                            key={option.value}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => toggleArrayFilter("dietary", option.value)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                                isActive
                                    ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                                    : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:border-orange-500"
                            }`}
                        >
                            <option.icon className={`w-4 h-4 ${isActive ? "text-white" : option.color}`} />
                            {option.label}
                        </motion.button>
                    )
                })}
                
                {/* Quick Sort */}
                <div className="relative ml-auto">
                    <select
                        value={filters.sortBy}
                        onChange={(e) => updateFilter("sortBy", e.target.value)}
                        className="appearance-none bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full px-4 py-2 pr-8 font-medium text-gray-600 dark:text-gray-300 focus:outline-none focus:border-orange-500 cursor-pointer"
                    >
                        {sortOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Expanded Filters Panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-6">
                            {/* Cuisines */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Cuisines</h3>
                                <div className="flex flex-wrap gap-2">
                                    {cuisines.map((cuisine) => {
                                        const isActive = cuisine === "All" 
                                            ? filters.cuisine.length === 0 
                                            : filters.cuisine.includes(cuisine)
                                        return (
                                            <button
                                                key={cuisine}
                                                onClick={() => {
                                                    if (cuisine === "All") {
                                                        updateFilter("cuisine", [])
                                                    } else {
                                                        toggleArrayFilter("cuisine", cuisine)
                                                    }
                                                }}
                                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                                    isActive
                                                        ? "bg-orange-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                                }`}
                                            >
                                                {cuisine}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Price Range */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Price Range</h3>
                                <div className="flex gap-3">
                                    {priceRanges.map((range) => {
                                        const isActive = filters.priceRange === range.value
                                        return (
                                            <button
                                                key={range.value}
                                                onClick={() => updateFilter("priceRange", range.value)}
                                                className={`flex-1 py-3 rounded-xl text-center font-medium transition-all ${
                                                    isActive
                                                        ? "bg-orange-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                                }`}
                                            >
                                                <div className="text-lg">{range.label}</div>
                                                {range.desc && <div className="text-xs opacity-70">{range.desc}</div>}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Rating */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Minimum Rating</h3>
                                <div className="flex gap-2">
                                    {[null, 3, 3.5, 4, 4.5].map((rating) => {
                                        const isActive = filters.rating === rating
                                        return (
                                            <button
                                                key={rating ?? "any"}
                                                onClick={() => updateFilter("rating", rating)}
                                                className={`flex items-center gap-1 px-4 py-2 rounded-full font-medium transition-all ${
                                                    isActive
                                                        ? "bg-orange-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                                }`}
                                            >
                                                {rating === null ? (
                                                    "Any"
                                                ) : (
                                                    <>
                                                        <Star className="w-4 h-4 fill-current" />
                                                        {rating}+
                                                    </>
                                                )}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Delivery Time */}
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Delivery Time</h3>
                                <div className="flex gap-2">
                                    {deliveryTimes.map((time) => {
                                        const isActive = (filters.deliveryTime || "") === time.value
                                        return (
                                            <button
                                                key={time.value}
                                                onClick={() => updateFilter("deliveryTime", time.value || null)}
                                                className={`flex items-center gap-1 px-4 py-2 rounded-full font-medium transition-all ${
                                                    isActive
                                                        ? "bg-orange-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                                }`}
                                            >
                                                <Clock className="w-4 h-4" />
                                                {time.label}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-800">
                                <button
                                    onClick={clearFilters}
                                    className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                >
                                    Clear all filters
                                </button>
                                <button
                                    onClick={() => {
                                        updateURL()
                                        setShowFilters(false)
                                    }}
                                    className="px-6 py-2 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
