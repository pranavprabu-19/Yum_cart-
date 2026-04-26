"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Plus, Search, Filter, Edit2, Trash2, Eye, EyeOff,
    ChefHat, Leaf, Flame, Clock, IndianRupee, Image as ImageIcon,
    X, Save, ArrowLeft, Loader2, Grid, List
} from "lucide-react"
import Link from "next/link"
import { formatPrice } from "@yum-cart/lib"
import { FeedbackBanner } from "@yum-cart/ui"

interface MenuItem {
    id: string
    name: string
    description: string | null
    price: number
    image: string | null
    isVeg: boolean
    isVegan: boolean
    isJain: boolean
    spiceLevel: number
    category: string
    subcategory: string | null
    tags: string | null
    available: boolean
    preparationTime: number | null
    calories: number | null
    allergens: string | null
    servingSize: string | null
    variants: string | null
    addons: string | null
}

interface MenuEditorProps {
    items: MenuItem[]
    categories: string[]
    restaurantId: string
    restaurantName: string
}

const defaultCategories = ["Starters", "Main Course", "Biryani", "Breads", "Desserts", "Beverages", "Chinese", "South Indian"]

export function MenuEditor({ items, categories, restaurantId, restaurantName }: MenuEditorProps) {
    const [menuItems, setMenuItems] = useState(items)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState("All")
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
    const [showAddModal, setShowAddModal] = useState(false)
    const [saving, setSaving] = useState(false)
    const [feedback, setFeedback] = useState<{ variant: "success" | "error"; message: string } | null>(null)

    // Form state for add/edit
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "Main Course",
        isVeg: true,
        isVegan: false,
        isJain: false,
        spiceLevel: 2,
        preparationTime: "20",
        available: true
    })

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            price: "",
            category: "Main Course",
            isVeg: true,
            isVegan: false,
            isJain: false,
            spiceLevel: 2,
            preparationTime: "20",
            available: true
        })
    }

    const openAddModal = () => {
        resetForm()
        setEditingItem(null)
        setShowAddModal(true)
    }

    const openEditModal = (item: MenuItem) => {
        setFormData({
            name: item.name,
            description: item.description || "",
            price: item.price.toString(),
            category: item.category,
            isVeg: item.isVeg,
            isVegan: item.isVegan,
            isJain: item.isJain,
            spiceLevel: item.spiceLevel,
            preparationTime: item.preparationTime?.toString() || "20",
            available: item.available
        })
        setEditingItem(item)
        setShowAddModal(true)
    }

    const handleSaveItem = async () => {
        if (!formData.name || !formData.price) {
            setFeedback({ variant: "error", message: "Name and price are required." })
            return
        }

        setSaving(true)
        try {
            const endpoint = editingItem
                ? "/api/restaurant-admin/menu/update"
                : "/api/restaurant-admin/menu/add"

            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...(editingItem ? { itemId: editingItem.id } : { restaurantId }),
                    name: formData.name,
                    description: formData.description,
                    price: parseFloat(formData.price),
                    category: formData.category,
                    isVeg: formData.isVeg,
                    isVegan: formData.isVegan,
                    isJain: formData.isJain,
                    spiceLevel: formData.spiceLevel,
                    preparationTime: parseInt(formData.preparationTime) || null,
                    available: formData.available
                })
            })

            const data = await response.json()

            if (response.ok) {
                if (editingItem) {
                    // Update existing item
                    setMenuItems(prev => prev.map(item =>
                        item.id === editingItem.id ? { ...item, ...data.item } : item
                    ))
                } else {
                    // Add new item
                    setMenuItems(prev => [...prev, data.item])
                }
                setShowAddModal(false)
                resetForm()
                setFeedback({
                    variant: "success",
                    message: editingItem ? "Menu item updated successfully." : "Menu item added successfully."
                })
            } else {
                setFeedback({ variant: "error", message: data.error || "Failed to save item." })
            }
        } catch (error) {
            console.error("Failed to save item:", error)
            setFeedback({ variant: "error", message: "Failed to save item." })
        } finally {
            setSaving(false)
        }
    }

    const allCategories = ["All", ...new Set([...categories, ...defaultCategories])]

    const filteredItems = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === "All" || item.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    const toggleAvailability = async (itemId: string, available: boolean) => {
        try {
            const response = await fetch("/api/restaurant-admin/menu/toggle", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ itemId, available: !available })
            })

            if (response.ok) {
                setMenuItems(prev => prev.map(item =>
                    item.id === itemId ? { ...item, available: !available } : item
                ))
                setFeedback({ variant: "success", message: "Item visibility updated." })
            }
        } catch (error) {
            console.error("Failed to toggle availability:", error)
            setFeedback({ variant: "error", message: "Failed to update item visibility." })
        }
    }

    const deleteItem = async (itemId: string) => {
        if (!confirm("Are you sure you want to delete this item?")) return

        try {
            const response = await fetch("/api/restaurant-admin/menu/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ itemId })
            })

            if (response.ok) {
                setMenuItems(prev => prev.filter(item => item.id !== itemId))
                setFeedback({ variant: "success", message: "Item removed from menu." })
            }
        } catch (error) {
            console.error("Failed to delete item:", error)
            setFeedback({ variant: "error", message: "Failed to delete item." })
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Header */}
            <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/restaurant-admin"
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                            >
                                <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Menu Management</h1>
                                <p className="text-sm text-gray-500">{restaurantName} • {menuItems.length} items</p>
                            </div>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={openAddModal}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors"
                        >
                            <Plus className="w-5 h-5" />
                            Add Item
                        </motion.button>
                    </div>

                    {/* Search & Filters */}
                    <div className="mt-4 flex items-center gap-4">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search menu items..."
                                className="w-full h-10 pl-10 pr-4 bg-gray-100 dark:bg-gray-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            />
                        </div>
                        <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode("grid")}
                                className={`p-2 rounded-md ${viewMode === "grid" ? "bg-white dark:bg-gray-700 shadow-sm" : ""}`}
                            >
                                <Grid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode("list")}
                                className={`p-2 rounded-md ${viewMode === "list" ? "bg-white dark:bg-gray-700 shadow-sm" : ""}`}
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {feedback && (
                        <div className="mt-4">
                            <FeedbackBanner
                                variant={feedback.variant}
                                message={feedback.message}
                                className={feedback.variant === "error"
                                    ? "border-red-500/20 bg-red-500/10 text-red-200"
                                    : "border-emerald-500/20 bg-emerald-500/10 text-emerald-200"
                                }
                            />
                        </div>
                    )}

                    {/* Category Tabs */}
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                        {allCategories.map((category) => {
                            const count = category === "All"
                                ? menuItems.length
                                : menuItems.filter(i => i.category === category).length
                            return (
                                <button
                                    key={category}
                                    onClick={() => setSelectedCategory(category)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${selectedCategory === category
                                            ? "bg-emerald-500 text-white"
                                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                                        }`}
                                >
                                    {category}
                                    <span className={`px-2 py-0.5 rounded-full text-xs ${selectedCategory === category ? "bg-white/20" : "bg-gray-200 dark:bg-gray-700"
                                        }`}>
                                        {count}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                {viewMode === "grid" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredItems.map((item) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`bg-white dark:bg-gray-900 rounded-2xl border overflow-hidden ${item.available
                                        ? "border-gray-200 dark:border-gray-800"
                                        : "border-red-200 dark:border-red-900/50 opacity-60"
                                    }`}
                            >
                                {/* Image */}
                                <div className="relative h-40 bg-gray-100 dark:bg-gray-800">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ChefHat className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                                        </div>
                                    )}
                                    {/* Badges */}
                                    <div className="absolute top-2 left-2 flex gap-1">
                                        <span className={`w-5 h-5 rounded border-2 flex items-center justify-center ${item.isVeg ? "border-green-500 bg-white" : "border-red-500 bg-white"
                                            }`}>
                                            <span className={`w-2 h-2 rounded-sm ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                        </span>
                                        {item.isVegan && (
                                            <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded">V</span>
                                        )}
                                    </div>
                                    {!item.available && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                            <span className="px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                                                Unavailable
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <h3 className="font-bold text-gray-900 dark:text-white truncate">{item.name}</h3>
                                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description || "No description"}</p>
                                    <div className="flex items-center justify-between mt-3">
                                        <span className="text-lg font-black text-emerald-600">{formatPrice(item.price)}</span>
                                        <span className="text-xs text-gray-400">{item.category}</span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <button
                                            onClick={() => toggleAvailability(item.id, item.available)}
                                            className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-sm font-medium ${item.available
                                                    ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600"
                                                    : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
                                                }`}
                                        >
                                            {item.available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            {item.available ? "Hide" : "Show"}
                                        </button>
                                        <button
                                            onClick={() => openEditModal(item)}
                                            className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                                        >
                                            <Edit2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                        </button>
                                        <button
                                            onClick={() => deleteItem(item.id)}
                                            className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-600" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredItems.map((item) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`bg-white dark:bg-gray-900 rounded-xl border p-4 flex items-center gap-4 ${item.available
                                        ? "border-gray-200 dark:border-gray-800"
                                        : "border-red-200 dark:border-red-900/50 opacity-60"
                                    }`}
                            >
                                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <ChefHat className="w-8 h-8 text-gray-300" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-4 h-4 rounded border ${item.isVeg ? "border-green-500" : "border-red-500"}`}>
                                            <span className={`block w-2 h-2 m-0.5 rounded-sm ${item.isVeg ? "bg-green-500" : "bg-red-500"}`} />
                                        </span>
                                        <h3 className="font-bold text-gray-900 dark:text-white truncate">{item.name}</h3>
                                        {!item.available && (
                                            <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 text-xs font-bold rounded">
                                                Hidden
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 truncate">{item.category}</p>
                                </div>
                                <span className="text-lg font-black text-emerald-600">{formatPrice(item.price)}</span>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => toggleAvailability(item.id, item.available)}
                                        className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
                                    >
                                        {item.available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                    <button
                                        onClick={() => openEditModal(item)}
                                        className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg"
                                    >
                                        <Trash2 className="w-4 h-4 text-red-600" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {filteredItems.length === 0 && (
                    <div className="text-center py-12">
                        <ChefHat className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500">No menu items found</p>
                        <button
                            onClick={openAddModal}
                            className="mt-4 px-4 py-2 bg-emerald-500 text-white font-medium rounded-lg"
                        >
                            Add your first item
                        </button>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setShowAddModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {editingItem ? "Edit Menu Item" : "Add Menu Item"}
                                </h2>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 space-y-5">
                                {/* Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Item Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                        placeholder="e.g., Butter Chicken"
                                        className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        placeholder="Describe your dish..."
                                        rows={2}
                                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                                    />
                                </div>

                                {/* Price & Category */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Price (₹) *
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                                            placeholder="199"
                                            min="0"
                                            className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Category
                                        </label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                            className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                        >
                                            {defaultCategories.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Dietary Options */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Dietary Type
                                    </label>
                                    <div className="flex flex-wrap gap-3">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="vegType"
                                                checked={formData.isVeg}
                                                onChange={() => setFormData(prev => ({ ...prev, isVeg: true }))}
                                                className="w-4 h-4 text-green-500"
                                            />
                                            <span className="flex items-center gap-1">
                                                <span className="w-4 h-4 rounded border-2 border-green-500 flex items-center justify-center">
                                                    <span className="w-2 h-2 rounded-sm bg-green-500" />
                                                </span>
                                                Veg
                                            </span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="vegType"
                                                checked={!formData.isVeg}
                                                onChange={() => setFormData(prev => ({ ...prev, isVeg: false }))}
                                                className="w-4 h-4 text-red-500"
                                            />
                                            <span className="flex items-center gap-1">
                                                <span className="w-4 h-4 rounded border-2 border-red-500 flex items-center justify-center">
                                                    <span className="w-2 h-2 rounded-sm bg-red-500" />
                                                </span>
                                                Non-Veg
                                            </span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.isVegan}
                                                onChange={(e) => setFormData(prev => ({ ...prev, isVegan: e.target.checked }))}
                                                className="w-4 h-4 text-emerald-500 rounded"
                                            />
                                            <span>Vegan</span>
                                        </label>
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.isJain}
                                                onChange={(e) => setFormData(prev => ({ ...prev, isJain: e.target.checked }))}
                                                className="w-4 h-4 text-emerald-500 rounded"
                                            />
                                            <span>Jain</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Spice Level */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Spice Level
                                    </label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((level) => (
                                            <button
                                                key={level}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, spiceLevel: level }))}
                                                className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1 transition-all ${formData.spiceLevel >= level
                                                        ? "bg-red-500 text-white"
                                                        : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                                                    }`}
                                            >
                                                <Flame className="w-4 h-4" />
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 text-center">
                                        {formData.spiceLevel === 1 && "Mild"}
                                        {formData.spiceLevel === 2 && "Low"}
                                        {formData.spiceLevel === 3 && "Medium"}
                                        {formData.spiceLevel === 4 && "Hot"}
                                        {formData.spiceLevel === 5 && "Extra Hot"}
                                    </p>
                                </div>

                                {/* Prep Time */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Preparation Time (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.preparationTime}
                                        onChange={(e) => setFormData(prev => ({ ...prev, preparationTime: e.target.value }))}
                                        placeholder="20"
                                        min="1"
                                        className="w-full h-12 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                    />
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex items-center gap-3 p-6 border-t border-gray-200 dark:border-gray-800">
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveItem}
                                    disabled={saving}
                                    className="flex-1 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-5 h-5" />
                                            {editingItem ? "Update Item" : "Add Item"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
