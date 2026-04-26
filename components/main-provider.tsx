import { CartProvider } from "./providers"
import { AccessibilityProvider } from "./accessibility-provider"

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AccessibilityProvider>
            <CartProvider>
                {children}
            </CartProvider>
        </AccessibilityProvider>
    )
}
