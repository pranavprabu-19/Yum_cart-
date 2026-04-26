"use client"

import { useState, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import {
    FileText, Download, Calendar, Filter, TrendingUp, IndianRupee,
    Receipt, BarChart3, FileDown, Search
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatINR } from "@/lib/invoice-generator"
import { formatPrice } from "@/lib/utils"

interface Order {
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
    createdAt: Date | string
    user: {
        name: string
        phone: string | null
        email: string | null
    }
    items: Array<{
        quantity: number
        price: number
        menuItem: {
            name: string
            category: string
            price: number
        }
    }>
    invoice?: {
        invoiceNumber: string
    } | null
}

interface Invoice {
    id: string
    invoiceNumber: string
    createdAt: Date | string
    subtotal: number
    cgst: number
    sgst: number
    igst: number
    total: number
    order: {
        id: string
        createdAt: Date | string
        status: string
    }
}

interface Props {
    restaurantName: string
    restaurantId: string
    orders: Order[]
    invoices: Invoice[]
}

type ReportType = "sales" | "tax" | "performance"
type DateRange = "today" | "week" | "month" | "custom"

export function ReportsViewer({ restaurantName, restaurantId, orders, invoices }: Props) {
    const [mounted, setMounted] = useState(false)
    const [reportType, setReportType] = useState<ReportType>("sales")
    const [dateRange, setDateRange] = useState<DateRange>("month")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        setMounted(true)
    }, [])

    // Filter orders by date range
    const filteredOrders = useMemo(() => {
        const now = new Date()
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

        let start: Date | null = null
        let end: Date = now

        if (dateRange === "today") {
            start = startOfToday
        } else if (dateRange === "week") {
            start = startOfWeek
        } else if (dateRange === "month") {
            start = startOfMonth
        } else if (dateRange === "custom") {
            if (startDate) start = new Date(startDate)
            if (endDate) end = new Date(endDate)
        }

        return orders.filter((order: Order) => {
            if (!start) return true
            const orderDate = new Date(order.createdAt)
            return orderDate >= start && orderDate <= end
        }).filter((order: Order) => {
            if (!searchQuery) return true
            const query = searchQuery.toLowerCase()
            return order.id.toLowerCase().includes(query) ||
                   order.user.name.toLowerCase().includes(query) ||
                   order.invoice?.invoiceNumber?.toLowerCase().includes(query)
        })
    }, [orders, dateRange, startDate, endDate, searchQuery])

    // Generate sales report data
    const salesReport = useMemo(() => {
        const completedOrders = filteredOrders.filter((o: Order) => 
            ["DELIVERED", "COMPLETED"].includes(o.status)
        )

        const totalRevenue = completedOrders.reduce((sum: number, o: Order) => sum + o.total, 0)
        const totalOrders = filteredOrders.length
        const completedCount = completedOrders.length
        const avgOrderValue = completedCount > 0 ? totalRevenue / completedCount : 0
        const totalTax = completedOrders.reduce((sum: number, o: Order) => 
            sum + (o.cgst || 0) + (o.sgst || 0) + (o.igst || 0), 0
        )

        // Group by date
        const byDate: Record<string, { revenue: number; orders: number; tax: number }> = {}
        completedOrders.forEach((order: Order) => {
            const date = new Date(order.createdAt).toISOString().split('T')[0]
            if (!byDate[date]) {
                byDate[date] = { revenue: 0, orders: 0, tax: 0 }
            }
            byDate[date].revenue += order.total
            byDate[date].orders += 1
            byDate[date].tax += (order.cgst || 0) + (order.sgst || 0) + (order.igst || 0)
        })

        return {
            totalRevenue,
            totalOrders,
            completedCount,
            cancelledCount: filteredOrders.filter((o: Order) => o.status === "CANCELLED").length,
            avgOrderValue,
            totalTax,
            byDate: Object.entries(byDate).map(([date, data]) => ({
                date: new Date(date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
                ...data
            })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        }
    }, [filteredOrders])

    // Generate tax report data
    const taxReport = useMemo(() => {
        const invoicesInRange = invoices.filter(inv => {
            if (!startDate && dateRange !== "custom") return true
            const invDate = new Date(inv.createdAt)
            const start = startDate ? new Date(startDate) : 
                         dateRange === "today" ? new Date(new Date().setHours(0, 0, 0, 0)) :
                         dateRange === "week" ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) :
                         new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            const end = endDate ? new Date(endDate) : new Date()
            return invDate >= start && invDate <= end
        })

        const totalCGST = invoicesInRange.reduce((sum, inv) => sum + inv.cgst, 0)
        const totalSGST = invoicesInRange.reduce((sum, inv) => sum + inv.sgst, 0)
        const totalIGST = invoicesInRange.reduce((sum, inv) => sum + inv.igst, 0)
        const totalTax = totalCGST + totalSGST + totalIGST
        const totalRevenue = invoicesInRange.reduce((sum, inv) => sum + inv.total, 0)

        return {
            invoiceCount: invoicesInRange.length,
            totalCGST,
            totalSGST,
            totalIGST,
            totalTax,
            totalRevenue,
            invoices: invoicesInRange
        }
    }, [invoices, dateRange, startDate, endDate])

    // Export to CSV
    const exportToCSV = (data: any[], filename: string) => {
        if (data.length === 0) return

        const headers = Object.keys(data[0])
        const csvContent = [
            headers.join(","),
            ...data.map(row => headers.map(header => {
                const value = row[header]
                if (typeof value === 'string' && value.includes(',')) {
                    return `"${value}"`
                }
                return value
            }).join(","))
        ].join("\n")

        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        a.click()
        window.URL.revokeObjectURL(url)
    }

    const handleExportSales = () => {
        const salesData = filteredOrders
            .filter((o: Order) => ["DELIVERED", "COMPLETED"].includes(o.status))
            .map((order: Order) => ({
                OrderID: order.id,
                Date: new Date(order.createdAt).toLocaleDateString("en-IN"),
                Customer: order.user.name,
                Phone: order.user.phone || "",
                Items: order.items.length,
                Subtotal: order.subtotal || order.total,
                CGST: order.cgst || 0,
                SGST: order.sgst || 0,
                IGST: order.igst || 0,
                DeliveryFee: order.deliveryFee || 0,
                Discount: order.discount || 0,
                Total: order.total,
                Status: order.status,
                Invoice: order.invoice?.invoiceNumber || ""
            }))
        exportToCSV(salesData, `sales-report-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`)
    }

    const handleExportTax = () => {
        const taxData = taxReport.invoices.map(inv => ({
            InvoiceNumber: inv.invoiceNumber,
            Date: new Date(inv.createdAt).toLocaleDateString("en-IN"),
            OrderID: inv.order.id,
            Subtotal: inv.subtotal,
            CGST: inv.cgst,
            SGST: inv.sgst,
            IGST: inv.igst,
            Total: inv.total,
            Status: inv.order.status
        }))
        exportToCSV(taxData, `tax-report-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`)
    }

    return (
        <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Reports
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Generate and export reports for {restaurantName}
                        </p>
                    </div>
                </div>

                {/* Report Type Selector */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-200 dark:border-gray-700 flex gap-1">
                    {([
                        { id: "sales" as ReportType, label: "Sales Report", icon: BarChart3 },
                        { id: "tax" as ReportType, label: "Tax Report", icon: Receipt },
                        { id: "performance" as ReportType, label: "Performance", icon: TrendingUp }
                    ]).map(type => (
                        <button
                            key={type.id}
                            onClick={() => setReportType(type.id)}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                                reportType === type.id
                                    ? "bg-orange-500 text-white"
                                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            }`}
                        >
                            <type.icon className="w-4 h-4" />
                            {type.label}
                        </button>
                    ))}
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Date Range */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <Calendar className="w-4 h-4 inline mr-1" />
                                Date Range
                            </label>
                            <select
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value as DateRange)}
                                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                            >
                                <option value="today">Today</option>
                                <option value="week">This Week</option>
                                <option value="month">This Month</option>
                                <option value="custom">Custom Range</option>
                            </select>
                        </div>

                        {/* Custom Date Range */}
                        {dateRange === "custom" && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        End Date
                                    </label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                                    />
                                </div>
                            </>
                        )}

                        {/* Search */}
                        <div className="relative">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <Search className="w-4 h-4 inline mr-1" />
                                Search
                            </label>
                            <input
                                type="text"
                                placeholder="Order ID, customer, invoice..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>

                {/* Sales Report */}
                {reportType === "sales" && (
                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Sales Report
                            </h3>
                            <Button
                                onClick={handleExportSales}
                                variant="outline"
                                className="gap-2"
                            >
                                <FileDown className="w-4 h-4" />
                                Export CSV
                            </Button>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(salesReport.totalRevenue)}
                                </p>
                            </div>
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total Orders</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {salesReport.totalOrders}
                                </p>
                            </div>
                            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Order Value</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(salesReport.avgOrderValue)}
                                </p>
                            </div>
                            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Tax Collected</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(salesReport.totalTax)}
                                </p>
                            </div>
                        </div>

                        {/* Orders Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Order ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Customer</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Amount</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Tax</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {filteredOrders
                                        .filter((o: Order) => ["DELIVERED", "COMPLETED"].includes(o.status))
                                        .slice(0, 50)
                                        .map((order: Order) => (
                                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                {new Date(order.createdAt).toLocaleDateString("en-IN")}
                                            </td>
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                #{order.id.slice(-8).toUpperCase()}
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                {order.user.name}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                                                {formatPrice(order.total)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                {formatPrice((order.cgst || 0) + (order.sgst || 0) + (order.igst || 0))}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    order.status === "DELIVERED" || order.status === "COMPLETED"
                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Tax Report */}
                {reportType === "tax" && (
                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Tax Report (GST)
                            </h3>
                            <Button
                                onClick={handleExportTax}
                                variant="outline"
                                className="gap-2"
                            >
                                <FileDown className="w-4 h-4" />
                                Export CSV
                            </Button>
                        </div>

                        {/* Summary */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total CGST</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(taxReport.totalCGST)}
                                </p>
                            </div>
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total SGST</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(taxReport.totalSGST)}
                                </p>
                            </div>
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total IGST</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(taxReport.totalIGST)}
                                </p>
                            </div>
                            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total Tax</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(taxReport.totalTax)}
                                </p>
                            </div>
                            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Invoices</p>
                                <p className="text-xl font-bold text-gray-900 dark:text-white">
                                    {taxReport.invoiceCount}
                                </p>
                            </div>
                        </div>

                        {/* Invoices Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Invoice #</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Date</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Subtotal</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">CGST</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">SGST</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">IGST</th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {taxReport.invoices.slice(0, 50).map(invoice => (
                                        <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                {invoice.invoiceNumber}
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                                {new Date(invoice.createdAt).toLocaleDateString("en-IN")}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                {formatPrice(invoice.subtotal)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                {formatPrice(invoice.cgst)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                {formatPrice(invoice.sgst)}
                                            </td>
                                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                                                {formatPrice(invoice.igst)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">
                                                {formatPrice(invoice.total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* Performance Report */}
                {reportType === "performance" && (
                    <motion.div
                        initial={mounted ? { opacity: 0, y: 20 } : false}
                        animate={mounted ? { opacity: 1, y: 0 } : false}
                        className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                            Performance Report
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Completion Rate</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {salesReport.totalOrders > 0 
                                        ? ((salesReport.completedCount / salesReport.totalOrders) * 100).toFixed(1)
                                        : 0}%
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {salesReport.completedCount} of {salesReport.totalOrders} orders
                                </p>
                            </div>

                            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Cancellation Rate</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {salesReport.totalOrders > 0 
                                        ? ((salesReport.cancelledCount / salesReport.totalOrders) * 100).toFixed(1)
                                        : 0}%
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {salesReport.cancelledCount} cancelled orders
                                </p>
                            </div>

                            <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Avg Order Value</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {formatPrice(salesReport.avgOrderValue)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Per completed order
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
    )
}
