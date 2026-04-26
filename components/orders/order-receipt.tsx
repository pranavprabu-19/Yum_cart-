"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Download, FileText, Loader2, Share2, Printer } from "lucide-react"
import { formatPrice } from "@/lib/utils"

interface OrderItem {
    id: string
    name: string
    quantity: number
    price: number
}

interface Order {
    id: string
    createdAt: string | Date
    status: string
    total: number
    subtotal: number
    deliveryFee: number
    discount: number
    tax: number
    deliveryAddress: string | null
    restaurant: {
        name: string
        address: string
    }
    items: OrderItem[]
    user?: {
        name: string | null
        email: string | null
    }
}

interface OrderReceiptProps {
    order: Order
    variant?: "button" | "link" | "icon"
}

export function OrderReceipt({ order, variant = "button" }: OrderReceiptProps) {
    const [generating, setGenerating] = useState(false)

    const generateReceipt = () => {
        setGenerating(true)

        // Create receipt HTML
        const receiptHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Order Receipt - ${order.id}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', system-ui, sans-serif; 
            padding: 40px; 
            max-width: 600px; 
            margin: 0 auto;
            color: #1f2937;
        }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px dashed #e5e7eb; }
        .logo { font-size: 28px; font-weight: 800; color: #f97316; margin-bottom: 5px; }
        .order-id { color: #6b7280; font-size: 14px; }
        .section { margin-bottom: 25px; }
        .section-title { font-weight: 700; font-size: 14px; color: #6b7280; text-transform: uppercase; margin-bottom: 10px; }
        .restaurant { font-size: 18px; font-weight: 700; margin-bottom: 5px; }
        .address { color: #6b7280; font-size: 14px; }
        .items-table { width: 100%; border-collapse: collapse; }
        .items-table th, .items-table td { padding: 12px 0; text-align: left; border-bottom: 1px solid #e5e7eb; }
        .items-table th { font-weight: 600; color: #6b7280; font-size: 12px; text-transform: uppercase; }
        .item-name { font-weight: 500; }
        .item-qty { color: #6b7280; }
        .item-price { text-align: right; font-weight: 600; }
        .summary { background: #f9fafb; padding: 20px; border-radius: 12px; }
        .summary-row { display: flex; justify-content: space-between; padding: 8px 0; }
        .summary-row.total { border-top: 2px solid #e5e7eb; margin-top: 10px; padding-top: 15px; font-weight: 700; font-size: 18px; }
        .summary-label { color: #6b7280; }
        .discount { color: #10b981; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px dashed #e5e7eb; color: #6b7280; font-size: 12px; }
        .status { display: inline-block; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
        .status.DELIVERED { background: #dcfce7; color: #16a34a; }
        .status.PENDING { background: #fef3c7; color: #d97706; }
        .status.CANCELLED { background: #fee2e2; color: #dc2626; }
        @media print { body { padding: 20px; } }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">🍕 YumCart</div>
        <div class="order-id">Order #${order.id.slice(-8).toUpperCase()}</div>
        <div style="margin-top: 10px;">
            <span class="status ${order.status}">${order.status}</span>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Order Date</div>
        <div>${new Date(order.createdAt).toLocaleString("en-IN", {
            dateStyle: "full",
            timeStyle: "short"
        })}</div>
    </div>

    <div class="section">
        <div class="section-title">Restaurant</div>
        <div class="restaurant">${order.restaurant.name}</div>
        <div class="address">${order.restaurant.address}</div>
    </div>

    ${order.deliveryAddress ? `
    <div class="section">
        <div class="section-title">Delivery Address</div>
        <div class="address">${order.deliveryAddress}</div>
    </div>
    ` : ""}

    <div class="section">
        <div class="section-title">Order Items</div>
        <table class="items-table">
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th style="text-align: right;">Price</th>
                </tr>
            </thead>
            <tbody>
                ${order.items.map(item => `
                    <tr>
                        <td class="item-name">${item.name}</td>
                        <td class="item-qty">×${item.quantity}</td>
                        <td class="item-price">₹${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    </div>

    <div class="summary">
        <div class="summary-row">
            <span class="summary-label">Subtotal</span>
            <span>₹${order.subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-row">
            <span class="summary-label">Delivery Fee</span>
            <span>₹${order.deliveryFee.toFixed(2)}</span>
        </div>
        ${order.discount > 0 ? `
        <div class="summary-row">
            <span class="summary-label">Discount</span>
            <span class="discount">-₹${order.discount.toFixed(2)}</span>
        </div>
        ` : ""}
        ${order.tax > 0 ? `
        <div class="summary-row">
            <span class="summary-label">Tax</span>
            <span>₹${order.tax.toFixed(2)}</span>
        </div>
        ` : ""}
        <div class="summary-row total">
            <span>Total</span>
            <span>₹${order.total.toFixed(2)}</span>
        </div>
    </div>

    <div class="footer">
        <p>Thank you for ordering with YumCart!</p>
        <p style="margin-top: 5px;">For support: support@yumcart.com</p>
    </div>
</body>
</html>
        `

        // Create blob and download
        const blob = new Blob([receiptHTML], { type: "text/html" })
        const url = URL.createObjectURL(blob)
        
        // Open in new window for printing
        const printWindow = window.open(url, "_blank")
        
        if (printWindow) {
            printWindow.onload = () => {
                // Auto-trigger print dialog
                // printWindow.print()
                setGenerating(false)
            }
        } else {
            // Fallback: download as HTML
            const a = document.createElement("a")
            a.href = url
            a.download = `YumCart-Receipt-${order.id.slice(-8)}.html`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            setGenerating(false)
        }

        URL.revokeObjectURL(url)
    }

    if (variant === "icon") {
        return (
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={generateReceipt}
                disabled={generating}
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="Download Receipt"
            >
                {generating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <FileText className="w-5 h-5" />
                )}
            </motion.button>
        )
    }

    if (variant === "link") {
        return (
            <button
                onClick={generateReceipt}
                disabled={generating}
                className="flex items-center gap-2 text-sm text-orange-500 hover:text-orange-600 font-medium disabled:opacity-50"
            >
                {generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Download className="w-4 h-4" />
                )}
                Download Receipt
            </button>
        )
    }

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateReceipt}
            disabled={generating}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
        >
            {generating ? (
                <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                </>
            ) : (
                <>
                    <FileText className="w-4 h-4" />
                    Download Receipt
                </>
            )}
        </motion.button>
    )
}
