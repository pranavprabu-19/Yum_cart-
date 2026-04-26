"use client"

import { useState, useTransition } from "react"
import { addMoneyToWallet } from "@/actions/wallet"
import { Plus, X } from "lucide-react"

export default function AddMoneyButton() {
    const [isOpen, setIsOpen] = useState(false)
    const [amount, setAmount] = useState("")
    const [isPending, startTransition] = useTransition()

    const handleAddMoney = async () => {
        const val = parseFloat(amount)
        if (!val || val <= 0) return

        startTransition(async () => {
            await addMoneyToWallet(val)
            setIsOpen(false)
            setAmount("")
        })
    }

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-sm font-medium transition-colors"
                disabled={isPending}
            >
                <Plus className="h-4 w-4" /> Add Money
            </button>
        )
    }

    return (
        <div className="flex items-center gap-2 bg-white/10 p-1 rounded-lg">
            <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                className="w-24 px-2 py-1 bg-white/20 text-white placeholder-white/50 rounded border-none outline-none text-sm"
                autoFocus
            />
            <button
                onClick={handleAddMoney}
                disabled={isPending}
                className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-bold transition-colors"
            >
                {isPending ? "..." : "Add"}
            </button>
            <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
            >
                <X className="h-4 w-4 text-white/70" />
            </button>
        </div>
    )
}
