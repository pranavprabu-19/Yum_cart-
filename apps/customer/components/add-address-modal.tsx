"use client"

import { useState, useTransition } from "react"
import { addAddress } from "@/actions/address"
import { MapPin, Plus, X, Home, Briefcase, Users } from "lucide-react"

export default function AddAddressModal({
    isOpen: controlledIsOpen,
    onClose: controlledOnClose
}: {
    isOpen?: boolean;
    onClose?: () => void
} = {}) {
    const [internalIsOpen, setInternalIsOpen] = useState(false)
    const [label, setLabel] = useState("Home")
    const [customLabel, setCustomLabel] = useState("")
    const [address, setAddress] = useState("")
    const [isDefault, setIsDefault] = useState(false)
    const [isPending, startTransition] = useTransition()

    const isControlled = controlledIsOpen !== undefined
    const isOpen = isControlled ? controlledIsOpen : internalIsOpen

    const handleClose = () => {
        if (isControlled && controlledOnClose) {
            controlledOnClose()
        } else {
            setInternalIsOpen(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const finalLabel = label === "Other" ? customLabel : label

        startTransition(async () => {
            const res = await addAddress({ label: finalLabel, address, setAsDefault: isDefault })
            if (res.success) {
                handleClose()
                setAddress("")
                setLabel("Home")
            } else {
                alert("Failed to add address")
            }
        })
    }

    if (!isOpen) {
        if (isControlled) return null

        return (
            <div
                onClick={() => setInternalIsOpen(true)}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 border-dashed flex flex-col items-center justify-center text-center gap-4 min-h-[200px] cursor-pointer hover:bg-gray-50 transition-colors group"
            >
                <div className="p-4 bg-gray-100 rounded-full text-gray-400 group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors">
                    <Plus className="h-6 w-6" />
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">Add New Address</h3>
                    <p className="text-xs text-gray-500 mt-1">Friends, Work, etc.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Add New Address</h3>
                    <button onClick={handleClose} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Label</label>
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {[
                                { id: "Home", icon: Home },
                                { id: "Work", icon: Briefcase },
                                { id: "Friends", icon: Users },
                                { id: "Other", icon: MapPin }
                            ].map(item => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setLabel(item.id)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors border ${label === item.id
                                        ? "bg-orange-600 text-white border-orange-600"
                                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                                        }`}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.id}
                                </button>
                            ))}
                        </div>
                        {label === "Other" && (
                            <input
                                type="text"
                                placeholder="Custom Label (e.g. Mom's House)"
                                value={customLabel}
                                onChange={e => setCustomLabel(e.target.value)}
                                className="mt-2 w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-200 outline-none"
                                required
                            />
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
                        <textarea
                            value={address}
                            onChange={e => setAddress(e.target.value)}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-200 outline-none"
                            rows={3}
                            placeholder="Full address details..."
                            required
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="default"
                            checked={isDefault}
                            onChange={e => setIsDefault(e.target.checked)}
                            className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500"
                        />
                        <label htmlFor="default" className="text-sm text-gray-600">Set as default delivery address</label>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
                    >
                        {isPending ? "Saving..." : "Save Address"}
                    </button>
                </form>
            </div>
        </div>
    )
}
