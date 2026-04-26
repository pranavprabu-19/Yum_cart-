"use client"

import { useState } from "react"
import { Menu } from "lucide-react"
import { motion } from "framer-motion"
import MobileMenu from "./mobile-menu"
import { useCart } from "./providers"

interface NavbarClientProps {
    userName?: string | null
    userEmail?: string | null
    isPremium: boolean
    userRole?: string | null
}

export default function NavbarClient({ userName, userEmail, isPremium, userRole = null }: NavbarClientProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const { cartItems } = useCart()
    const cartCount = cartItems.length

    return (
        <>
            {/* Mobile Menu Button */}
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsMenuOpen(true)}
                className="md:hidden p-2.5 hover:bg-gray-100 rounded-xl transition-colors active:bg-gray-200"
                aria-label="Open menu"
            >
                <Menu className="h-6 w-6 text-gray-700" />
            </motion.button>

            {/* Mobile Menu */}
            <MobileMenu
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                userName={userName}
                userEmail={userEmail}
                isPremium={isPremium}
                cartItemCount={cartCount}
                userRole={userRole}
            />
        </>
    )
}
