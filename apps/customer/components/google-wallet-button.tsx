"use client"

import { useState } from "react"
import { createGoogleWalletPass } from "@/actions/google-wallet"
import { Loader2 } from "lucide-react"
import Image from "next/image"

export default function GoogleWalletButton({ userId }: { userId: string }) {
    const [loading, setLoading] = useState(false)

    const handleAddToWallet = async () => {
        setLoading(true)
        try {
            const res = await createGoogleWalletPass(userId)
            if (res.url) {
                window.open(res.url, "_blank")
            } else if (res.error) {
                alert("Could not create pass: " + res.error)
            }
        } catch (e) {
            console.error(e)
            alert("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleAddToWallet}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-black text-white px-6 py-3 rounded-full hover:bg-gray-900 transition-all shadow-md active:scale-95 disabled:opacity-50"
        >
            {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
                <div className="flex items-center gap-2">
                    {/* Google Wallet Logo SVG */}
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21.5 12H19.25V9H17V12H14.75V14.25H17V17.25H19.25V14.25H21.5V12Z" fill="#34A853" />
                        <path d="M13.2995 5.25H4.2001C3.1001 5.25 2.19932 6.14922 2.19932 7.25234L2.2001 17.25H12.2001L13.2995 5.25Z" fill="#EA4335" />
                        <path d="M12.2001 17.25V7.25234C12.2001 6.14922 13.0993 5.25 14.1993 5.25H23.2987L22.1993 17.25H12.2001Z" fill="#FBBC04" />
                        <path d="M2.2001 17.25H22.1993V18.75C22.1993 19.85 21.3001 20.75 20.1993 20.75H4.19932C3.1001 20.75 2.19932 19.85 2.19932 18.75V17.25H2.2001Z" fill="#4285F4" />
                    </svg>
                    <span className="font-medium">Add to Google Wallet</span>
                </div>
            )}
        </button>
    )
}
