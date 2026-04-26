/**
 * UPI Payment QR Code Generator
 * Generates UPI deep links and QR codes for payments
 */

import QRCode from 'qrcode'

/**
 * Generate UPI payment URL
 */
export function generateUpiUrl(params: {
    upiId: string
    merchantName: string
    amount: number
    orderId: string
    transactionNote?: string
}): string {
    const { upiId, merchantName, amount, orderId, transactionNote } = params
    
    const note = transactionNote || `Order-${orderId}`
    
    // UPI URL format: upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&tn=NOTE&cu=INR
    const upiUrl = new URL("upi://pay")
    upiUrl.searchParams.set("pa", upiId) // Payee address (UPI ID)
    upiUrl.searchParams.set("pn", merchantName) // Payee name
    upiUrl.searchParams.set("am", amount.toFixed(2)) // Amount
    upiUrl.searchParams.set("tn", note) // Transaction note
    upiUrl.searchParams.set("cu", "INR") // Currency
    
    return upiUrl.toString()
}

/**
 * Generate QR code as SVG string using qrcode library
 */
export async function generateQRCodeSVG(data: string, size: number = 200): Promise<string> {
    try {
        // Generate real QR code SVG using qrcode library
        const svg = await QRCode.toString(data, {
            type: 'svg',
            width: size,
            margin: 1,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M' // Medium error correction for good balance
        })
        return svg
    } catch (error) {
        console.error('Error generating QR code:', error)
        // Fallback to placeholder if QR generation fails
        return `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
                <rect width="100%" height="100%" fill="white"/>
                <rect x="10" y="10" width="60" height="60" fill="black"/>
                <rect x="20" y="20" width="40" height="40" fill="white"/>
                <rect x="30" y="30" width="20" height="20" fill="black"/>
                <rect x="${size-70}" y="10" width="60" height="60" fill="black"/>
                <rect x="${size-60}" y="20" width="40" height="40" fill="white"/>
                <rect x="${size-50}" y="30" width="20" height="20" fill="black"/>
                <rect x="10" y="${size-70}" width="60" height="60" fill="black"/>
                <rect x="20" y="${size-60}" width="40" height="40" fill="white"/>
                <rect x="30" y="${size-50}" width="20" height="20" fill="black"/>
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="12" fill="#666">
                    Scan to Pay
                </text>
            </svg>
        `
    }
}

/**
 * Generate UPI payment data for invoice
 * Returns async function to generate QR code SVG
 */
export async function generateUpiPaymentData(params: {
    upiId: string
    merchantName: string
    amount: number
    orderId: string
}): Promise<{
    upiUrl: string
    qrCodeSvg: string
    upiId: string
    amount: string
}> {
    const upiUrl = generateUpiUrl(params)
    const qrCodeSvg = await generateQRCodeSVG(upiUrl, 200)
    
    return {
        upiUrl,
        qrCodeSvg,
        upiId: params.upiId,
        amount: `₹${params.amount.toFixed(2)}`
    }
}

/**
 * Deep links for popular UPI apps
 */
export function getUpiAppLinks(upiUrl: string): Array<{
    name: string
    icon: string
    link: string
}> {
    // Convert upi:// to app-specific schemes
    const encodedUrl = encodeURIComponent(upiUrl)
    
    return [
        {
            name: "Google Pay",
            icon: "gpay",
            link: `tez://upi/pay?${upiUrl.split("?")[1]}`
        },
        {
            name: "PhonePe",
            icon: "phonepe",
            link: `phonepe://pay?${upiUrl.split("?")[1]}`
        },
        {
            name: "Paytm",
            icon: "paytm",
            link: `paytmmp://pay?${upiUrl.split("?")[1]}`
        },
        {
            name: "BHIM",
            icon: "bhim",
            link: upiUrl // BHIM uses standard UPI scheme
        }
    ]
}
