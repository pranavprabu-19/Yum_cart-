"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    FileText,
    Download,
    Eye,
    Search,
    Filter,
    Calendar,
    IndianRupee,
    Receipt,
    Clock,
    CheckCircle,
    XCircle,
    Printer,
    X,
    ChevronDown,
    RefreshCw,
    TrendingUp,
    AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateInvoiceHTML, formatINR, generateInvoiceNumber } from "@/lib/invoice-generator"

interface OrderItem {
    name: string
    quantity: number
    price: number
}

interface OrderData {
    id: string
    status: string
    total: number
    subtotal: number
    cgst: number
    sgst: number
    igst: number
    deliveryFee: number
    packagingFee: number
    discount: number
    paymentMethod: string
    paymentStatus: string
    createdAt: string
    customer: {
        name: string
        phone: string | null
        email: string | null
        address: string
    }
    items: OrderItem[]
    hasInvoice: boolean
    invoiceNumber: string | null
}

interface RestaurantData {
    id: string
    name: string
    address: string
    phone: string | null
    gstin: string | null
    fssaiLicense: string | null
    upiId: string | null
}

interface Stats {
    totalRevenue: number
    totalTax: number
    invoicedCount: number
    pendingPaymentsCount: number
    pendingPaymentsAmount: number
}

interface Props {
    orders: OrderData[]
    restaurant: RestaurantData
    stats: Stats
}

type DateFilter = "all" | "today" | "week" | "month"
type PaymentFilter = "all" | "PENDING" | "PAID"
type InvoiceFilter = "all" | "invoiced" | "not_invoiced"

export function InvoiceManagement({ orders, restaurant, stats }: Props) {
    const [mounted, setMounted] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [dateFilter, setDateFilter] = useState<DateFilter>("all")
    const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all")
    const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>("all")
    const [showFilters, setShowFilters] = useState(false)
    const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null)
    const [showPreview, setShowPreview] = useState(false)
    const [generatingInvoice, setGeneratingInvoice] = useState<string | null>(null)
    const [previewHtml, setPreviewHtml] = useState<string>("")

    useEffect(() => {
        setMounted(true)
    }, [])

    // Generate invoice HTML for preview when selectedOrder changes
    useEffect(() => {
        if (selectedOrder && showPreview) {
            const generatePreviewHtml = async () => {
                try {
                    // Fetch invoice HTML from API (server-side QR code generation)
                    const response = await fetch(`/api/invoices/generate?orderId=${selectedOrder.id}`)
                    if (response.ok) {
                        const data = await response.json()
                        setPreviewHtml(data.invoiceHTML || "")
                    } else {
                        // Fallback: generate without QR code for preview
                        const invoiceData = generateInvoiceData(selectedOrder)
                        // Note: generateInvoiceHTML requires server-side qrcode library
                        // For client preview, we'll use the API endpoint
                        setPreviewHtml("")
                    }
                } catch (error) {
                    console.error("Error generating preview HTML:", error)
                    setPreviewHtml("")
                }
            }
            generatePreviewHtml()
        }
    }, [selectedOrder, showPreview, restaurant])

    // Filter orders
    const filteredOrders = useMemo(() => {
        const now = new Date()
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

        return orders.filter(order => {
            // Search filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase()
                const matchesId = order.id.toLowerCase().includes(query)
                const matchesCustomer = order.customer.name.toLowerCase().includes(query)
                const matchesInvoice = order.invoiceNumber?.toLowerCase().includes(query)
                if (!matchesId && !matchesCustomer && !matchesInvoice) return false
            }

            // Date filter
            const orderDate = new Date(order.createdAt)
            if (dateFilter === "today" && orderDate < startOfToday) return false
            if (dateFilter === "week" && orderDate < startOfWeek) return false
            if (dateFilter === "month" && orderDate < startOfMonth) return false

            // Payment filter
            if (paymentFilter !== "all" && order.paymentStatus !== paymentFilter) return false

            // Invoice filter
            if (invoiceFilter === "invoiced" && !order.hasInvoice) return false
            if (invoiceFilter === "not_invoiced" && order.hasInvoice) return false

            return true
        })
    }, [orders, searchQuery, dateFilter, paymentFilter, invoiceFilter])

    const generateInvoiceData = (order: OrderData) => {
        return {
            invoiceNumber: order.invoiceNumber || generateInvoiceNumber("INV"),
            invoiceDate: new Date(order.createdAt),
            orderId: order.id,
            customerName: order.customer.name,
            customerPhone: order.customer.phone || undefined,
            customerEmail: order.customer.email || undefined,
            customerAddress: order.customer.address,
            restaurantName: restaurant.name,
            restaurantAddress: restaurant.address,
            restaurantPhone: restaurant.phone || undefined,
            restaurantGstin: restaurant.gstin || undefined,
            restaurantFssai: restaurant.fssaiLicense || undefined,
            items: order.items.map(item => ({
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            subtotal: order.subtotal,
            cgst: order.cgst,
            sgst: order.sgst,
            igst: order.igst,
            deliveryFee: order.deliveryFee,
            packagingFee: order.packagingFee,
            discount: order.discount,
            total: order.total,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus === "PAID" ? "Paid" : "Pending",
            upiId: restaurant.upiId || undefined
        }
    }

    const handleViewInvoice = (order: OrderData) => {
        setSelectedOrder(order)
        setShowPreview(true)
    }

    const handleDownloadInvoice = async (order: OrderData) => {
        try {
            // Use API endpoint to generate invoice HTML with QR code
            const response = await fetch(`/api/invoices/generate?orderId=${order.id}`)
            if (!response.ok) {
                throw new Error("Failed to fetch invoice")
            }
            const data = await response.json()
            const html = data.invoiceHTML
            
            // Open in new window for printing
            const printWindow = window.open("", "_blank")
            if (printWindow) {
                printWindow.document.write(html)
                printWindow.document.close()
                printWindow.onload = () => {
                    printWindow.print()
                }
            }
        } catch (error) {
            console.error("Error generating invoice for print:", error)
            alert("Failed to generate invoice. Please try again.")
        }
    }

    const handleGenerateInvoice = async (order: OrderData) => {
        setGeneratingInvoice(order.id)
        try {
            const response = await fetch("/api/invoices/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId: order.id })
            })
            
            if (!response.ok) {
                // Try to parse error response
                let errorMessage = "Failed to generate invoice"
                try {
                    const errorData = await response.json()
                    errorMessage = errorData.error || errorMessage
                } catch {
                    // If JSON parsing fails, use status text
                    errorMessage = response.statusText || `HTTP ${response.status}`
                }
                throw new Error(errorMessage)
            }
            
            // Refresh the page to show updated invoice status
            window.location.reload()
        } catch (error: any) {
            console.error("Error generating invoice:", error)
            
            // More specific error messages
            if (error instanceof TypeError && error.message === "Failed to fetch") {
                alert("Network error: Unable to connect to server. Please check your connection and try again.")
            } else if (error.message) {
                alert(`Error: ${error.message}`)
            } else {
                alert("Failed to generate invoice. Please try again.")
            }
        } finally {
            setGeneratingInvoice(null)
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "DELIVERED":
            case "COMPLETED":
                return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            case "PENDING":
                return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
            case "CANCELLED":
                return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            default:
                return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
        }
    }

    const getPaymentStatusIcon = (status: string) => {
        if (status === "PAID") {
            return <CheckCircle className="w-4 h-4 text-green-500" />
        }
        return <Clock className="w-4 h-4 text-yellow-500" />
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Invoices & Billing
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Manage invoices for {restaurant.name}
                        </p>
                    </div>
                    <Button
                        onClick={() => window.location.reload()}
                        variant="outline"
                        className="gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                <IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Monthly Revenue</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatINR(stats.totalRevenue)}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        transition={{ delay: 0.1 }}
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">GST Collected</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatINR(stats.totalTax)}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        transition={{ delay: 0.2 }}
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                <Receipt className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Invoices Generated</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {stats.invoicedCount}
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        transition={{ delay: 0.3 }}
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                                <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Pending Payments</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {stats.pendingPaymentsCount}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {formatINR(stats.pendingPaymentsAmount)}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Search and Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by order ID, customer name, or invoice number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            />
                        </div>

                        {/* Filter Toggle */}
                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            className="gap-2"
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
                        </Button>
                    </div>

                    {/* Filter Options */}
                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                                    {/* Date Filter */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Calendar className="w-4 h-4 inline mr-1" />
                                            Date Range
                                        </label>
                                        <select
                                            value={dateFilter}
                                            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                                            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                                        >
                                            <option value="all">All Time</option>
                                            <option value="today">Today</option>
                                            <option value="week">This Week</option>
                                            <option value="month">This Month</option>
                                        </select>
                                    </div>

                                    {/* Payment Status Filter */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <IndianRupee className="w-4 h-4 inline mr-1" />
                                            Payment Status
                                        </label>
                                        <select
                                            value={paymentFilter}
                                            onChange={(e) => setPaymentFilter(e.target.value as PaymentFilter)}
                                            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                                        >
                                            <option value="all">All</option>
                                            <option value="PAID">Paid</option>
                                            <option value="PENDING">Pending</option>
                                        </select>
                                    </div>

                                    {/* Invoice Status Filter */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <FileText className="w-4 h-4 inline mr-1" />
                                            Invoice Status
                                        </label>
                                        <select
                                            value={invoiceFilter}
                                            onChange={(e) => setInvoiceFilter(e.target.value as InvoiceFilter)}
                                            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                                        >
                                            <option value="all">All</option>
                                            <option value="invoiced">Has Invoice</option>
                                            <option value="not_invoiced">No Invoice</option>
                                        </select>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Orders Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Order
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Invoice
                                    </th>
                                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-12 text-center">
                                            <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                                            <p className="text-gray-500 dark:text-gray-400">No orders found</p>
                                            <p className="text-sm text-gray-400">Try adjusting your filters</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map((order, index) => (
                                        <motion.tr
                                            key={order.id}
                                            initial={mounted ? { opacity: 0 } : false}
                                            animate={mounted ? { opacity: 1 } : false}
                                            transition={{ delay: index * 0.02 }}
                                            className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                                        >
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        #{order.id.slice(-8).toUpperCase()}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric"
                                                        })}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {order.customer.name}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {order.customer.phone || "No phone"}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {formatINR(order.total)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        GST: {formatINR(order.cgst + order.sgst)}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                                        {getPaymentStatusIcon(order.paymentStatus)}
                                                        {order.paymentStatus}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                {order.hasInvoice ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <CheckCircle className="w-4 h-4 text-green-500" />
                                                        <span className="text-sm text-gray-600 dark:text-gray-300">
                                                            {order.invoiceNumber}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">Not generated</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleViewInvoice(order)}
                                                        title="View Invoice"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleDownloadInvoice(order)}
                                                        title="Print/Download"
                                                    >
                                                        <Printer className="w-4 h-4" />
                                                    </Button>
                                                    {!order.hasInvoice && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleGenerateInvoice(order)}
                                                            disabled={generatingInvoice === order.id}
                                                            className="gap-1"
                                                        >
                                                            {generatingInvoice === order.id ? (
                                                                <RefreshCw className="w-4 h-4 animate-spin" />
                                                            ) : (
                                                                <FileText className="w-4 h-4" />
                                                            )}
                                                            Generate
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination info */}
                    <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {filteredOrders.length} of {orders.length} orders
                        </p>
                    </div>
                </div>
            </div>

            {/* Invoice Preview Modal */}
            <AnimatePresence>
                {showPreview && selectedOrder && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={() => setShowPreview(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                    Invoice Preview
                                </h3>
                                <div className="flex items-center gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleDownloadInvoice(selectedOrder)}
                                        className="gap-1"
                                    >
                                        <Printer className="w-4 h-4" />
                                        Print
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setShowPreview(false)}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Invoice Content */}
                            <div className="overflow-auto max-h-[calc(90vh-80px)]">
                                {previewHtml ? (
                                    <iframe
                                        srcDoc={previewHtml}
                                        className="w-full h-[800px] border-0"
                                        title="Invoice Preview"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-[800px]">
                                        <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
