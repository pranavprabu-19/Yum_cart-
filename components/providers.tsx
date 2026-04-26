"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { type MenuItem } from "@prisma/client"

type CartItem = MenuItem & {
    quantity: number
    restaurantId: string
}

type CartContextType = {
    items: CartItem[]
    addItem: (item: MenuItem, restaurantId: string) => void
    updateQuantity: (id: string, delta: number) => void
    removeItem: (id: string) => void
    clearCart: () => void
    total: number
    currency: string
    region: string
}

const CartContext = createContext<CartContextType | undefined>(undefined)

import { getCart, syncCartToDB } from "@/actions/cart"

// ... imports

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [isLoaded, setIsLoaded] = useState(false)
    // Enforce India Region
    const currency = "INR"
    const region = "IN"

    // 1. Initial Load: Try DB first, then LocalStorage
    useEffect(() => {
        const initCart = async () => {
            try {
                // Try fetching from DB (works if logged in)
                const dbCart = await getCart();
                if (dbCart && dbCart.length > 0) {
                    console.log("Loaded cart from DB", dbCart)
                    setItems(dbCart as CartItem[])
                } else {
                    // Fallback to LocalStorage
                    const saved = localStorage.getItem("cart")
                    if (saved) setItems(JSON.parse(saved))
                }
            } catch (error) {
                console.error("Failed to load cart", error)
                // Fallback on error
                const saved = localStorage.getItem("cart")
                if (saved) setItems(JSON.parse(saved))
            } finally {
                setIsLoaded(true)
            }
        }
        initCart()
    }, [])

    // 2. Sync: Save to LocalStorage AND Database
    useEffect(() => {
        if (!isLoaded) return // Don't sync empty state before load

        localStorage.setItem("cart", JSON.stringify(items))

        // fire and forget sync to DB
        syncCartToDB(items).catch(err => console.error("Sync error", err))

    }, [items, isLoaded])

    const addItem = (item: MenuItem, restaurantId: string) => {
        setItems(prev => {


            const existing = prev.find(i => i.id === item.id)
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
            }
            return [...prev, { ...item, quantity: 1, restaurantId }]
        })
    }

    const updateQuantity = (id: string, delta: number) => {
        setItems(prev => prev.map(item => {
            if (item.id === id) {
                return { ...item, quantity: Math.max(0, item.quantity + delta) }
            }
            return item
        }).filter(i => i.quantity > 0))
    }

    const removeItem = (id: string) => {
        setItems(prev => prev.filter(item => item.id !== id))
    }

    const clearCart = () => setItems([])

    const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0)

    return (
        <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, total, currency, region }}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    const context = useContext(CartContext)
    if (!context) throw new Error("useCart must be used within CartProvider")
    return context
}
