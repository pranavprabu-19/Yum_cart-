"use client"

import { useState } from "react"
import { Filter, X, Search, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface OrderFilters {
  status: string | null
  dateRange: "all" | "today" | "week" | "month" | "custom"
  startDate?: string
  endDate?: string
  restaurantName: string
  searchQuery: string
  sortBy: "date-desc" | "date-asc" | "amount-desc" | "amount-asc" | "status"
}

interface OrderHistoryFiltersProps {
  filters: OrderFilters
  onFiltersChange: (filters: OrderFilters) => void
  onClose?: () => void
}

export default function OrderHistoryFilters({
  filters,
  onFiltersChange,
  onClose
}: OrderHistoryFiltersProps) {
  const [localFilters, setLocalFilters] = useState<OrderFilters>(filters)
  const [showFilters, setShowFilters] = useState(false)

  const updateFilter = (key: keyof OrderFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const resetFilters = () => {
    const defaultFilters: OrderFilters = {
      status: null,
      dateRange: "all",
      restaurantName: "",
      searchQuery: "",
      sortBy: "date-desc"
    }
    setLocalFilters(defaultFilters)
    onFiltersChange(defaultFilters)
  }

  const statusOptions = [
    { value: null, label: "All Status" },
    { value: "PENDING", label: "Pending" },
    { value: "PREPARING", label: "Preparing" },
    { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" }
  ]

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          value={localFilters.searchQuery}
          onChange={(e) => updateFilter("searchQuery", e.target.value)}
          placeholder="Search by order ID, restaurant, or items..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
        />
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-200"
        >
          <Filter className="h-4 w-4" />
          <span>Filters</span>
        </button>

        <select
          value={localFilters.status || ""}
          onChange={(e) => updateFilter("status", e.target.value || null)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
        >
          {statusOptions.map(opt => (
            <option key={opt.value || "all"} value={opt.value || ""} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={localFilters.sortBy}
          onChange={(e) => updateFilter("sortBy", e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Amount: High to Low</option>
          <option value="amount-asc">Amount: Low to High</option>
          <option value="status">By Status</option>
        </select>

        <select
          value={localFilters.dateRange}
          onChange={(e) => updateFilter("dateRange", e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="custom">Custom Range</option>
        </select>

        {(localFilters.status || localFilters.dateRange !== "all" || localFilters.searchQuery || localFilters.restaurantName) && (
          <button
            onClick={resetFilters}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 dark:text-white">Advanced Filters</h3>
            <button
              onClick={() => setShowFilters(false)}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-500 dark:text-gray-400"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {localFilters.dateRange === "custom" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={localFilters.startDate || ""}
                  onChange={(e) => updateFilter("startDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={localFilters.endDate || ""}
                  onChange={(e) => updateFilter("endDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Restaurant Name
            </label>
            <input
              type="text"
              value={localFilters.restaurantName}
              onChange={(e) => updateFilter("restaurantName", e.target.value)}
              placeholder="Filter by restaurant..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      )}
    </div>
  )
}
