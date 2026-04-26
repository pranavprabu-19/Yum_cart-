"use client"
import { createContext, useContext, useState, ReactNode } from "react"

interface CartContextType {
    cartItems: any[]
    addToCart: (item: any) => void
    removeFromCart: (id: string) => void
    updateItemQuantity: (id: string, quantity: number) => void
    clearCart: () => void
    cartTotal: number
}

const CartContext = createContext<CartContextType>({
    cartItems: [],
    addToCart: () => { },
    removeFromCart: () => { },
    updateItemQuantity: () => { },
    clearCart: () => { },
    cartTotal: 0
})

export function CartProvider({ children }: { children: ReactNode }) {
    const [cartItems, setCartItems] = useState<any[]>([])

    const addToCart = (item: any) => {
        setCartItems(currentItems => {
            const existingItem = currentItems.find(i => i.id === item.id)
            if (existingItem) {
                return currentItems.map(i =>
                    i.id === item.id
                        ? { ...i, quantity: (i.quantity || 1) + (item.quantity || 1) }
                        : i
                )
            }
            return [...currentItems, { ...item, quantity: item.quantity || 1 }]
        })
    }

    const removeFromCart = (id: string) => {
        setCartItems(cartItems.filter(item => item.id !== id))
    }

    const updateItemQuantity = (id: string, quantity: number) => {
        if (quantity < 1) {
            removeFromCart(id)
            return
        }
        setCartItems(cartItems.map(item =>
            item.id === id ? { ...item, quantity } : item
        ))
    }

    const clearCart = () => setCartItems([])

    const cartTotal = cartItems.reduce((acc, item) => acc + ((item.price || 0) * (item.quantity || 1)), 0)

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateItemQuantity, clearCart, cartTotal }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext)
