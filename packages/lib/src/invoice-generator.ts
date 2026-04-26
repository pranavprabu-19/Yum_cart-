/**
 * Invoice Generator with Indian GST Compliance
 * Generates HTML invoices that can be converted to PDF
 */

import { generateUpiPaymentData, getUpiAppLinks } from "./upi-qr"

// Re-export for convenience
export { generateUpiPaymentData, getUpiAppLinks } from "./upi-qr"

export interface InvoiceItem {
    name: string
    quantity: number
    price: number
    hsn?: string // HSN code for GST
}

export interface InvoiceData {
    // Invoice details
    invoiceNumber: string
    invoiceDate: Date
    orderId: string

    // Customer details
    customerName: string
    customerPhone?: string
    customerEmail?: string
    customerAddress: string
    customerGstin?: string

    // Restaurant details
    restaurantName: string
    restaurantAddress: string
    restaurantPhone?: string
    restaurantGstin?: string
    restaurantFssai?: string

    // Items
    items: InvoiceItem[]

    // Amounts
    subtotal: number
    cgst: number
    sgst: number
    igst?: number
    deliveryFee: number
    deliveryGst?: number
    packagingFee?: number
    discount: number
    total: number

    // Payment
    paymentMethod: string
    paymentStatus: string
    upiId?: string
}

/**
 * Calculate GST amounts
 */
export function calculateGST(subtotal: number, isInterstate: boolean = false): {
    cgst: number
    sgst: number
    igst: number
    totalTax: number
} {
    // Food GST rate is 5% (2.5% CGST + 2.5% SGST for intra-state)
    const gstRate = 0.05

    if (isInterstate) {
        const igst = subtotal * gstRate
        return { cgst: 0, sgst: 0, igst, totalTax: igst }
    }

    const cgst = subtotal * (gstRate / 2)
    const sgst = subtotal * (gstRate / 2)
    return { cgst, sgst, igst: 0, totalTax: cgst + sgst }
}

/**
 * Generate invoice number
 */
export function generateInvoiceNumber(prefix: string = "INV"): string {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${prefix}-${year}${month}-${random}`
}

/**
 * Format currency for Indian Rupees
 */
export function formatINR(amount: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount)
}

/**
 * Generate HTML Invoice
 */
export async function generateInvoiceHTML(data: InvoiceData): Promise<string> {
    const upiPayment = data.upiId ? await generateUpiPaymentData({
        upiId: data.upiId,
        merchantName: data.restaurantName,
        amount: data.total,
        orderId: data.orderId
    }) : null

    const invoiceDate = new Date(data.invoiceDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    })

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Tax Invoice - ${data.invoiceNumber}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', system-ui, sans-serif;
            max-width: 72mm;  /* 80mm thermal printer printable width (72mm) */
            width: 100%;
            margin: 0 auto;
            padding: 3mm 4mm;  /* Reduced padding for narrow width */
            color: #1f2937;
            font-size: 9px;    /* Slightly smaller font for narrow width */
            line-height: 1.3;
        }
        .invoice-box {
            border: 2px solid #1f2937;
            border-radius: 4px;
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #f97316 0%, #dc2626 100%);
            color: white;
            padding: 4mm;  /* Reduced for 80mm width */
            text-align: center;
        }
        .header h1 { font-size: 14px; margin-bottom: 2px; font-weight: 700; }
        .header .subtitle { opacity: 0.9; font-size: 9px; font-weight: 600; }
        
        .invoice-meta {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 2px 4px;  /* Reduced gap for narrow width */
            padding: 3mm 4mm;  /* Reduced padding for 80mm width */
            background: #f9fafb;
            border: 1px solid #d1d5db;
            border-bottom: 1px solid #e5e7eb;
            font-size: 9px;  /* Slightly smaller for narrow width */
        }
        .invoice-meta > div {
            display: flex;
            flex-direction: column;
        }
        .invoice-meta .label { color: #6b7280; font-size: 8px; text-transform: uppercase; font-weight: 700; }
        .invoice-meta .value { font-weight: 700; font-size: 9px; margin-top: 1px; }
        
        .parties {
            display: flex;
            flex-direction: column;
            padding: 4mm;  /* Reduced for 80mm width */
            gap: 3mm;  /* Reduced gap */
        }
        .party {
            padding: 3mm;  /* Reduced padding */
            background: #f9fafb;
            border: 1px solid #d1d5db;
            border-radius: 3px;
        }
        .party-title {
            font-size: 9px;
            text-transform: uppercase;
            color: #6b7280;
            margin-bottom: 4px;
            font-weight: 700;
        }
        .party-name { font-weight: 700; font-size: 12px; margin-bottom: 3px; }
        .party-detail { color: #6b7280; font-size: 9px; margin-top: 2px; font-weight: 500; }
        .gstin { 
            display: inline-block;
            background: #dbeafe;
            color: #1d4ed8;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 9px;
            font-weight: 600;
            margin-top: 4px;
        }
        
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 0;
            font-size: 10px;
            border: 1px solid #d1d5db;
        }
        .items-table th {
            background: #f3f4f6;
            padding: 4px 2px;  /* Reduced padding */
            text-align: left;
            font-size: 8px;  /* Smaller for narrow width */
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
            border: 1px solid #d1d5db;
        }
        .items-table td {
            padding: 4px 2px;  /* Reduced padding for narrow width */
            border: 1px solid #d1d5db;
            border-bottom: 1px solid #e5e7eb;
            font-size: 9px;  /* Slightly smaller for 80mm */
            font-weight: 500;
        }
        .items-table .text-right { text-align: right; }
        .items-table .item-name { font-weight: 600; }
        .items-table .hsn { color: #9ca3af; font-size: 9px; }
        
        .summary {
            padding: 4mm;  /* Reduced for 80mm width */
            background: #f9fafb;
            border: 1px solid #d1d5db;
        }
        .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
            font-size: 10px;
        }
        .summary-row span:not(.summary-label):not(.discount) {
            font-weight: 600;
        }
        .summary-row.total {
            border-top: 2px solid #e5e7eb;
            margin-top: 5px;
            padding-top: 8px;
            font-size: 14px;
            font-weight: 700;
        }
        .summary-label { color: #6b7280; font-weight: 600; }
        .discount { color: #059669; }
        
        .payment-section {
            padding: 4mm;  /* Reduced for 80mm width */
            display: flex;
            flex-direction: column;
            gap: 3mm;  /* Reduced gap */
            align-items: center;
            border: 1px solid #d1d5db;
        }
        .qr-box {
            text-align: center;
            padding: 5mm;  /* Reduced for 80mm width */
            background: white;
            border: 2px dashed #e5e7eb;
            border-radius: 3px;
        }
        .qr-box svg { max-width: 60px; height: auto; }  /* Smaller QR for narrow width */
        .qr-label { 
            font-size: 10px; 
            color: #6b7280; 
            margin-top: 5px;
        }
        .upi-id {
            font-family: monospace;
            background: #f3f4f6;
            padding: 4px 8px;
            border-radius: 3px;
            margin-top: 4px;
            font-size: 10px;
            font-weight: 600;
        }
        .payment-info { 
            width: 100%;
            text-align: center;
        }
        .payment-info > div:first-child {
            font-weight: 700;
            margin-bottom: 5px;
            font-size: 10px;
        }
        .payment-info > div:last-child {
            color: #6b7280;
            font-size: 10px;
            font-weight: 500;
        }
        .payment-apps {
            display: flex;
            gap: 6px;
            margin-top: 8px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .payment-app {
            padding: 4px 8px;
            background: #f3f4f6;
            border-radius: 3px;
            font-size: 9px;
            color: #4b5563;
        }
        
        .footer {
            text-align: center;
            padding: 4mm;  /* Reduced for 80mm width */
            background: #f9fafb;
            border-top: 2px solid #d1d5db;
            color: #6b7280;
            font-size: 8px;  /* Smaller for narrow width */
            font-weight: 600;
        }
        .footer p {
            margin-top: 3px;
            font-size: 9px;
            font-weight: 600;
        }
        .footer p:first-child {
            margin-top: 0;
        }
        .footer p:last-child {
            font-size: 8px;
        }
        .footer .brand { font-weight: 700; color: #f97316; }
        
        @media print {
            @page {
                size: 72mm auto;  /* 80mm thermal printer with 72mm printable width */
                margin: 0mm;
            }
            body {
                max-width: 72mm;  /* 80mm thermal printer printable width */
                padding: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .invoice-box {
                border: 2px solid #1f2937 !important;
                border-radius: 0;
                page-break-inside: avoid;
            }
            .invoice-meta {
                border: 2px solid #374151 !important;
            }
            .party {
                border: 2px solid #374151 !important;
            }
            .items-table,
            .items-table th,
            .items-table td {
                border: 1px solid #374151 !important;
            }
            .summary {
                border: 2px solid #374151 !important;
                page-break-inside: avoid;
            }
            .payment-section {
                border: 2px solid #374151 !important;
                page-break-inside: avoid;
            }
            .footer {
                border-top: 3px solid #374151 !important;
            }
            .parties {
                page-break-inside: avoid;
            }
            * {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="invoice-box">
        <!-- Header -->
        <div class="header">
            <h1>TAX INVOICE</h1>
            <div class="subtitle">Original for Recipient</div>
        </div>
        
        <!-- Invoice Meta -->
        <div class="invoice-meta">
            <div>
                <div class="label">Invoice No.</div>
                <div class="value">${data.invoiceNumber}</div>
            </div>
            <div>
                <div class="label">Date</div>
                <div class="value">${invoiceDate}</div>
            </div>
            <div>
                <div class="label">Order ID</div>
                <div class="value">#${data.orderId.slice(-8).toUpperCase()}</div>
            </div>
            <div>
                <div class="label">Payment</div>
                <div class="value">${data.paymentStatus}</div>
            </div>
        </div>
        
        <!-- Parties -->
        <div class="parties">
            <div class="party">
                <div class="party-title">From</div>
                <div class="party-name">${data.restaurantName}</div>
                <div class="party-detail">${data.restaurantAddress}</div>
                ${data.restaurantPhone ? `<div class="party-detail">Tel: ${data.restaurantPhone}</div>` : ""}
                ${data.restaurantGstin ? `<div class="gstin">GSTIN: ${data.restaurantGstin}</div>` : ""}
                ${data.restaurantFssai ? `<div class="party-detail" style="margin-top:5px">FSSAI: ${data.restaurantFssai}</div>` : ""}
            </div>
            <div class="party">
                <div class="party-title">Bill To</div>
                <div class="party-name">${data.customerName}</div>
                <div class="party-detail">${data.customerAddress}</div>
                ${data.customerPhone ? `<div class="party-detail">Tel: ${data.customerPhone}</div>` : ""}
                ${data.customerEmail ? `<div class="party-detail">${data.customerEmail}</div>` : ""}
                ${data.customerGstin ? `<div class="gstin">GSTIN: ${data.customerGstin}</div>` : ""}
            </div>
        </div>
        
        <!-- Items Table -->
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width:50%">Item Description</th>
                    <th class="text-right">HSN</th>
                    <th class="text-right">Qty</th>
                    <th class="text-right">Rate</th>
                    <th class="text-right">Amount</th>
                </tr>
            </thead>
            <tbody>
                ${data.items.map(item => `
                    <tr>
                        <td class="item-name">${item.name}</td>
                        <td class="text-right hsn">${item.hsn || "9963"}</td>
                        <td class="text-right">${item.quantity}</td>
                        <td class="text-right">${formatINR(item.price)}</td>
                        <td class="text-right">${formatINR(item.price * item.quantity)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
        
        <!-- Summary -->
        <div class="summary">
            <div class="summary-row">
                <span class="summary-label">Subtotal</span>
                <span>${formatINR(data.subtotal)}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">CGST @ 2.5%</span>
                <span>${formatINR(data.cgst)}</span>
            </div>
            <div class="summary-row">
                <span class="summary-label">SGST @ 2.5%</span>
                <span>${formatINR(data.sgst)}</span>
            </div>
            ${data.igst && data.igst > 0 ? `
            <div class="summary-row">
                <span class="summary-label">IGST @ 5%</span>
                <span>${formatINR(data.igst)}</span>
            </div>
            ` : ""}
            <div class="summary-row">
                <span class="summary-label">Delivery Fee</span>
                <span>${formatINR(data.deliveryFee)}</span>
            </div>
            ${data.packagingFee && data.packagingFee > 0 ? `
            <div class="summary-row">
                <span class="summary-label">Packaging</span>
                <span>${formatINR(data.packagingFee)}</span>
            </div>
            ` : ""}
            ${data.discount > 0 ? `
            <div class="summary-row">
                <span class="summary-label">Discount</span>
                <span class="discount">-${formatINR(data.discount)}</span>
            </div>
            ` : ""}
            <div class="summary-row total">
                <span>Total Amount</span>
                <span>${formatINR(data.total)}</span>
            </div>
        </div>
        
        <!-- Payment Section with QR -->
        ${upiPayment ? `
        <div class="payment-section">
            <div class="qr-box">
                ${upiPayment.qrCodeSvg}
                <div class="qr-label">Scan to Pay</div>
                <div class="upi-id">${upiPayment.upiId}</div>
            </div>
            <div class="payment-info">
                <div>Pay via UPI</div>
                <div>
                    Scan the QR code or use the UPI ID to make payment.
                    Amount: <strong>${upiPayment.amount}</strong>
                </div>
                <div class="payment-apps">
                    <span class="payment-app">Google Pay</span>
                    <span class="payment-app">PhonePe</span>
                    <span class="payment-app">Paytm</span>
                    <span class="payment-app">BHIM</span>
                </div>
            </div>
        </div>
        ` : ""}
        
        <!-- Footer -->
        <div class="footer">
            <p>Thank you for ordering with <span class="brand">YumCart</span>!</p>
            <p>HSN Code 9963 - Restaurant Services</p>
            <p>
                This is a computer-generated invoice and does not require a signature.
            </p>
        </div>
    </div>
</body>
</html>
    `
}
