"use client"

import { updateOrderStatus } from "@/actions/update-order"

import { Loader2 } from "lucide-react"
import { useTransition } from "react"

export default function OrderStatusControls({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
    const [isPending, startTransition] = useTransition()

    const handleUpdate = (status: string) => {
        startTransition(async () => {
            await updateOrderStatus(orderId, status)
        })
    }

    if (currentStatus === "DELIVERED") return null;

    return (
        <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-xl dashed border-2">
            <h4 className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wider">Demo Controls (Dev Only)</h4>
            <div className="flex gap-2 flex-wrap">
                {currentStatus !== "PREPARING" && (
                    <button
                        onClick={() => handleUpdate("PREPARING")}
                        disabled={isPending}
                        className="px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50"
                    >
                        Set to Preparing
                    </button>
                )}
                {currentStatus !== "OUT_FOR_DELIVERY" && (
                    <button
                        onClick={() => handleUpdate("OUT_FOR_DELIVERY")}
                        disabled={isPending}
                        className="px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50"
                    >
                        Set to Out for Delivery
                    </button>
                )}
                <button
                    onClick={() => handleUpdate("DELIVERED")}
                    disabled={isPending}
                    className="px-3 py-1.5 text-xs bg-green-50 border border-green-200 text-green-700 rounded-lg font-medium hover:bg-green-100 disabled:opacity-50"
                >
                    Set to Delivered
                </button>
                {isPending && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
            </div>
            <p className="text-xs text-gray-400 mt-2">
                * Click these to simulate the delivery process for testing.
            </p>
        </div>
    )
}
