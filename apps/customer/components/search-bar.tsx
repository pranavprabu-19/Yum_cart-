"use client"

import { useState, useEffect, useRef } from "react"
import { Search, Loader2, Store } from "lucide-react"
import { motion } from "framer-motion"
import VoiceSearch from "./voice-search"
import { searchMenuItems, searchRestaurants } from "@/app/actions/search"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { type Restaurant, type MenuItem } from "@prisma/client"

type SearchResults = {
    restaurants: Restaurant[]
    items: (MenuItem & { restaurant: Restaurant })[]
}

export default function SearchBar() {
    const router = useRouter()
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<SearchResults>({ restaurants: [], items: [] })
    const [isLoading, setIsLoading] = useState(false)
    const [showResults, setShowResults] = useState(false)
    const searchRef = useRef<HTMLDivElement>(null)

    const handleResultClick = (url: string) => {
        setShowResults(false)
        setQuery("")
        router.push(url)
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                setIsLoading(true)
                const [r, i] = await Promise.all([
                    searchRestaurants(query),
                    searchMenuItems(query)
                ])
                setResults({ restaurants: r, items: i })
                setIsLoading(false)
                setShowResults(true)
            } else {
                setResults({ restaurants: [], items: [] })
                setShowResults(false)
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [query])

    const handleSearch = (text: string) => {
        setQuery(text)
    }

    return (
        <div ref={searchRef} className="relative max-w-2xl mx-auto z-50">
            <div className="relative group">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setShowResults(true)}
                    placeholder="Search for food or restaurants..."
                    className="w-full pl-14 pr-16 py-5 rounded-2xl text-gray-900 placeholder:text-gray-400 bg-white/95 backdrop-blur-md shadow-2xl hover:shadow-3xl focus:shadow-3xl focus:outline-none focus:ring-4 focus:ring-orange-300/40 border-2 border-white/50 transition-all text-lg font-medium hover:border-orange-200 focus:border-orange-300"
                />
                <div className="absolute left-5 top-5 h-6 w-6 text-orange-500">
                    <Search className="h-full w-full" />
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <VoiceSearch onSearch={handleSearch} />
                </div>
            </div>

            {showResults && (query.length >= 2) && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-3 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 overflow-hidden max-h-96 overflow-y-auto premium-card z-50"
                >
                    {isLoading ? (
                        <div className="p-4 flex justify-center text-gray-500">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : (
                        <>
                            {results.restaurants.length === 0 && results.items.length === 0 ? (
                                <div className="p-4 text-center text-gray-500">No results found</div>
                            ) : (
                                <>
                                    {results.restaurants.length > 0 && (
                                        <div className="p-3">
                                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2 flex items-center gap-2">
                                                <Store className="h-3.5 w-3.5" />
                                                Restaurants
                                            </h3>
                                            {results.restaurants.map((r) => (
                                                <div
                                                    key={r.id}
                                                    onClick={() => handleResultClick(`/restaurant/${r.id}`)}
                                                    className="flex items-center gap-3 p-3 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 rounded-xl transition-all duration-200 group border border-transparent hover:border-orange-100 cursor-pointer"
                                                >
                                                    <div className="h-10 w-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform shadow-sm">
                                                        <Store className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-sm text-gray-900 group-hover:text-orange-600 transition-colors">{r.name}</p>
                                                        <p className="text-xs text-gray-500 line-clamp-1">{r.address}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {results.items.length > 0 && (
                                        <div className="p-3 border-t border-gray-200">
                                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-2 mt-2">Food Items</h3>
                                            {results.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    onClick={() => handleResultClick(`/restaurant/${item.restaurantId}`)}
                                                    className="flex items-center gap-3 p-3 hover:bg-gradient-to-r hover:from-orange-50 hover:to-yellow-50 rounded-xl transition-all duration-200 group border border-transparent hover:border-orange-100 cursor-pointer"
                                                >
                                                    <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-gray-100 shadow-sm group-hover:shadow-md transition-shadow">
                                                        <Image src={item.image || "/placeholder.jpg"} alt={item.name} fill className="object-cover group-hover:scale-110 transition-transform" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-sm text-gray-900 group-hover:text-orange-600 transition-colors">{item.name}</p>
                                                        <p className="text-xs text-gray-500">{item.restaurant?.name}</p>
                                                    </div>
                                                    <span className="ml-auto font-bold text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded-lg">₹{item.price}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </motion.div>
            )}
        </div>
    )
}
