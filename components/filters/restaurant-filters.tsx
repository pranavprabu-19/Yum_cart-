"use client"

import { useState } from "react"
import { Filter, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface FilterState {
  priceRange: [number, number]
  minRating: number
  deliveryTime: number | null
  cuisine: string[]
  isVeg: boolean | null
  sortBy: "rating" | "distance" | "price" | "deliveryTime"
}

interface RestaurantFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  availableCuisines: string[]
  onClose?: () => void
}

export default function RestaurantFilters({
  filters,
  onFiltersChange,
  availableCuisines,
  onClose
}: RestaurantFiltersProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters)

  const updateFilter = (key: keyof FilterState, value: any) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const resetFilters = () => {
    const defaultFilters: FilterState = {
      priceRange: [0, 2000],
      minRating: 0,
      deliveryTime: null,
      cuisine: [],
      isVeg: null,
      sortBy: "rating"
    }
    setLocalFilters(defaultFilters)
    onFiltersChange(defaultFilters)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </h3>
        <div className="flex gap-2">
          <button
            onClick={resetFilters}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Reset
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Sort By */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>
        <select
          value={localFilters.sortBy}
          onChange={(e) => updateFilter("sortBy", e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        >
          <option value="rating">Rating</option>
          <option value="distance">Distance</option>
          <option value="price">Price (Low to High)</option>
          <option value="deliveryTime">Delivery Time</option>
        </select>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Minimum Rating: {localFilters.minRating > 0 ? `${localFilters.minRating}+` : "Any"}
        </label>
        <input
          type="range"
          min="0"
          max="5"
          step="0.5"
          value={localFilters.minRating}
          onChange={(e) => updateFilter("minRating", parseFloat(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Any</span>
          <span>5★</span>
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price Range: ₹{localFilters.priceRange[0]} - ₹{localFilters.priceRange[1]}
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={localFilters.priceRange[0]}
            onChange={(e) => updateFilter("priceRange", [parseFloat(e.target.value) || 0, localFilters.priceRange[1]])}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Min"
          />
          <input
            type="number"
            min="0"
            value={localFilters.priceRange[1]}
            onChange={(e) => updateFilter("priceRange", [localFilters.priceRange[0], parseFloat(e.target.value) || 2000])}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Max"
          />
        </div>
      </div>

      {/* Delivery Time */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Max Delivery Time
        </label>
        <select
          value={localFilters.deliveryTime || ""}
          onChange={(e) => updateFilter("deliveryTime", e.target.value ? parseInt(e.target.value) : null)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        >
          <option value="">Any</option>
          <option value="30">30 minutes</option>
          <option value="45">45 minutes</option>
          <option value="60">60 minutes</option>
        </select>
      </div>

      {/* Cuisine Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cuisine
        </label>
        <div className="flex flex-wrap gap-2">
          {availableCuisines.map(cuisine => (
            <button
              key={cuisine}
              onClick={() => {
                const newCuisines = localFilters.cuisine.includes(cuisine)
                  ? localFilters.cuisine.filter(c => c !== cuisine)
                  : [...localFilters.cuisine, cuisine]
                updateFilter("cuisine", newCuisines)
              }}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                localFilters.cuisine.includes(cuisine)
                  ? "bg-orange-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {cuisine}
            </button>
          ))}
        </div>
      </div>

      {/* Veg/Non-Veg Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Food Type
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => updateFilter("isVeg", localFilters.isVeg === true ? null : true)}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              localFilters.isVeg === true
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Veg Only
          </button>
          <button
            onClick={() => updateFilter("isVeg", localFilters.isVeg === false ? null : false)}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
              localFilters.isVeg === false
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Non-Veg
          </button>
        </div>
      </div>
    </div>
  )
}
