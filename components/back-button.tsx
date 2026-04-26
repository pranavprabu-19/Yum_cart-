"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export default function BackButton({ className = "" }: { className?: string }) {
    const router = useRouter()

    return (
        <button
            onClick={() => router.back()}
            className={`flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors font-medium mb-4 ${className}`}
        >
            <ArrowLeft className="h-4 w-4" />
            Back
        </button>
    )
}
