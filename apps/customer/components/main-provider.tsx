"use client"

import { CartProvider } from "./providers"
import { AccessibilityProvider } from "./accessibility-provider"
import { ReactNode } from "react"

export function Providers({ children }: { children: ReactNode }) {
    return (
        <AccessibilityProvider>
            <CartProvider>
                {children}
            </CartProvider>
        </AccessibilityProvider>
    )
}
