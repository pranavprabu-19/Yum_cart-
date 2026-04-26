"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
    QrCode, Copy, Check, ExternalLink, Smartphone,
    IndianRupee, Clock, CheckCircle, AlertCircle, Loader2
} from "lucide-react"
import { generateUpiPaymentData, getUpiAppLinks } from "@/lib/upi-qr"

interface UpiPaymentProps {
    upiId: string
    merchantName: string
    amount: number
    orderId: string
    onPaymentComplete?: () => void
}

export function UpiPayment({ upiId, merchantName, amount, orderId, onPaymentComplete }: UpiPaymentProps) {
    const [copied, setCopied] = useState(false)
    const [paymentStatus, setPaymentStatus] = useState<"pending" | "checking" | "success" | "failed">("pending")

    const paymentData = generateUpiPaymentData({
        upiId,
        merchantName,
        amount,
        orderId
    })

    const appLinks = getUpiAppLinks(paymentData.upiUrl)

    const copyUpiId = async () => {
        try {
            await navigator.clipboard.writeText(upiId)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error("Failed to copy:", err)
        }
    }

    const checkPaymentStatus = async () => {
        setPaymentStatus("checking")
        
        // Simulate payment check - in production, this would call your payment verification API
        setTimeout(() => {
            // For demo, randomly succeed or stay pending
            const success = Math.random() > 0.5
            if (success) {
                setPaymentStatus("success")
                onPaymentComplete?.()
            } else {
                setPaymentStatus("pending")
            }
        }, 2000)
    }

    return (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                    <IndianRupee className="w-6 h-6" />
                    <span className="text-3xl font-black">{amount.toFixed(2)}</span>
                </div>
                <p className="text-white/80 text-sm">Pay to {merchantName}</p>
            </div>

            {/* QR Code Section */}
            <div className="p-6">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                    {/* QR Code */}
                    <div className="bg-white p-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <div 
                            className="w-48 h-48 flex items-center justify-center"
                            dangerouslySetInnerHTML={{ __html: paymentData.qrCodeSvg }}
                        />
                        <p className="text-center text-sm text-gray-500 mt-3">
                            Scan with any UPI app
                        </p>
                    </div>

                    {/* Payment Info */}
                    <div className="flex-1 space-y-4">
                        {/* UPI ID */}
                        <div>
                            <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">
                                UPI ID
                            </label>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-xl px-4 py-3 font-mono text-sm">
                                    {upiId}
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={copyUpiId}
                                    className={`p-3 rounded-xl transition-colors ${
                                        copied 
                                            ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" 
                                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
                                    }`}
                                >
                                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                </motion.button>
                            </div>
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">
                                Amount
                            </label>
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl px-4 py-3 font-bold text-lg">
                                {paymentData.amount}
                            </div>
                        </div>

                        {/* Order ID */}
                        <div>
                            <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">
                                Order Reference
                            </label>
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl px-4 py-3 font-mono text-sm">
                                Order-{orderId.slice(-8).toUpperCase()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
                    </div>
                    <div className="relative flex justify-center">
                        <span className="px-3 bg-white dark:bg-gray-900 text-xs text-gray-400 uppercase">
                            Or pay using
                        </span>
                    </div>
                </div>

                {/* UPI App Links */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {appLinks.map((app) => (
                        <a
                            key={app.name}
                            href={app.link}
                            className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                        >
                            <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                                <Smartphone className="w-6 h-6 text-purple-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {app.name}
                            </span>
                        </a>
                    ))}
                </div>

                {/* Payment Status */}
                <div className="mt-6">
                    {paymentStatus === "pending" && (
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={checkPaymentStatus}
                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-purple-500/30 transition-all"
                        >
                            <Clock className="w-5 h-5" />
                            I've Made the Payment
                        </motion.button>
                    )}

                    {paymentStatus === "checking" && (
                        <div className="flex items-center justify-center gap-3 py-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-amber-600">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="font-medium">Verifying payment...</span>
                        </div>
                    )}

                    {paymentStatus === "success" && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex items-center justify-center gap-3 py-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-emerald-600"
                        >
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-medium">Payment successful!</span>
                        </motion.div>
                    )}

                    {paymentStatus === "failed" && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex items-center justify-center gap-3 py-4 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-600"
                        >
                            <AlertCircle className="w-5 h-5" />
                            <span className="font-medium">Payment not found. Please try again.</span>
                        </motion.div>
                    )}
                </div>

                {/* Help Text */}
                <p className="text-center text-xs text-gray-400 mt-4">
                    Payment will be verified automatically. If not updated, click the button above.
                </p>
            </div>
        </div>
    )
}
