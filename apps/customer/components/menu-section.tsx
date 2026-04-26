"use client"

import { useState } from "react"
import Image from "next/image"
import { Plus, Minus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useCart } from "@/components/providers"

interface MenuItem {
    id: string
    name: string
    description: string | null
    price: number
    image: string | null
    isVeg: boolean
    category: string
}

interface MenuSectionProps {
    menu: MenuItem[]
    restaurantId: string
    currency: string
    region: string
    openTime: string
    closeTime: string
}

export default function MenuSection({
    menu,
    restaurantId,
    currency,
    region,
    openTime,
    closeTime
}: MenuSectionProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>("All")
    const [searchQuery, setSearchQuery] = useState("")

    // Extract unique categories
    const categories = ["All", ...Array.from(new Set(menu.map(item => item.category)))]

    // Filter items
    const filteredItems = menu.filter(item => {
        const matchesCategory = selectedCategory === "All" || item.category === selectedCategory
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (item.description || "").toLowerCase().includes(searchQuery.toLowerCase())
        return matchesCategory && matchesSearch
    })

    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <div className="space-y-4 sticky top-0 bg-gray-50 dark:bg-black pt-4 pb-2 z-10">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                        placeholder="Search menu..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={cn(
                                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                                selectedCategory === category
                                    ? "bg-orange-600 text-white"
                                    : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800"
                            )}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            {/* Menu Items Grid */}
            <div className="space-y-4">
                {filteredItems.length > 0 ? (
                    filteredItems.map(item => (
                        <MenuItemCard
                            key={item.id}
                            item={item}
                            currency={currency}
                            restaurantId={restaurantId}
                        />
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        <p>No items found.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

function MenuItemCard({ item, currency, restaurantId }: { item: MenuItem, currency: string, restaurantId: string }) {
    const { cartItems, addToCart, removeFromCart, updateItemQuantity } = useCart()

    // Find item in cart
    const cartItem = cartItems.find((i: any) => i.id === item.id)
    const quantity = cartItem?.quantity || 0

    const handleAdd = () => {
        addToCart({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            isVeg: item.isVeg,
            restaurantId: restaurantId,
            quantity: 1
        })
    }

    const handleRemove = () => {
        if (quantity > 1) {
            updateItemQuantity(item.id, quantity - 1)
        } else {
            removeFromCart(item.id)
        }
    }

    return (
        <div className="flex gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className={cn(
                                "h-4 w-4 border-[3px] rounded-sm flex items-center justify-center p-[2px]",
                                item.isVeg ? "border-green-600" : "border-red-600"
                            )}>
                                <div className={cn(
                                    "h-full w-full rounded-full",
                                    item.isVeg ? "bg-green-600" : "bg-red-600"
                                )} />
                            </div>
                            {item.isVeg ? (
                                <span className="text-xs font-bold text-green-600">VEG</span>
                            ) : (
                                <span className="text-xs font-bold text-red-600">NON-VEG</span>
                            )}
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-gray-100">{item.name}</h3>
                    </div>
                </div>
                <p className="text-sm text-gray-500 line-clamp-2">{item.description}</p>
                <div className="font-bold text-gray-900 dark:text-gray-100">
                    ₹ {item.price}
                </div>
            </div>

            <div className="relative w-32 h-32 flex-shrink-0">
                <div className="relative w-full h-24 rounded-lg overflow-hidden mb-2">
                    <Image
                        src={item.image || "/placeholder-food.jpg"}
                        alt={item.name}
                        fill
                        className="object-cover"
                    />
                </div>

                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 shadow-lg">
                    {quantity === 0 ? (
                        <Button
                            variant="outline"
                            size="sm"
                            className="bg-white dark:bg-gray-800 text-orange-600 border-orange-200 dark:border-orange-900 hover:bg-orange-50 dark:hover:bg-orange-950 font-bold px-6 h-9 uppercase text-xs"
                            onClick={handleAdd}
                        >
                            Add
                        </Button>
                    ) : (
                        <div className="flex items-center bg-white dark:bg-gray-800 rounded-md border border-orange-200 dark:border-orange-900 h-9 shadow-sm">
                            <button
                                onClick={handleRemove}
                                className="px-2 h-full text-gray-500 hover:text-orange-600 transition-colors"
                            >
                                <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold text-orange-600">{quantity}</span>
                            <button
                                onClick={handleAdd}
                                className="px-2 h-full text-gray-500 hover:text-orange-600 transition-colors"
                            >
                                <Plus className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
