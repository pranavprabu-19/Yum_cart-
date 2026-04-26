"use client"

import QRCode from "react-qr-code"
import Image from "next/image"

interface UPIQRCodeProps {
    upiId: string
    name: string
    amount: number
    note?: string
}

export function UPIQRCode({ upiId, name, amount, note = "Payment for Food Order" }: UPIQRCodeProps) {
    // Construct UPI URL
    // Format: upi://pay?pa=<UPI_ID>&pn=<NAME>&am=<AMOUNT>&cu=INR&tn=<NOTE>
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center gap-4">
            <div className="bg-white p-2 rounded-lg border-2 border-gray-100 relative mb-2">
                <QRCode
                    value={upiUrl}
                    size={200}
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                    viewBox={`0 0 256 256`}
                    level="H" // High error correction to support logo overlay
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white p-1.5 rounded-full shadow-sm border border-gray-100">
                        <Image
                            src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg"
                            alt="GPay"
                            width={40}
                            height={24}
                            className="h-6 w-10 object-contain"
                        />
                    </div>
                </div>
            </div>

            <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Scan with any UPI App</p>
                <div className="flex items-center justify-center gap-2 mb-2">
                    <Image src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="GPay" width={24} height={24} className="h-6 w-auto" />
                    <Image src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" alt="UPI" width={24} height={24} className="h-6 w-auto" />
                </div>
                <p className="font-mono text-xs text-gray-400 break-all">{upiId}</p>
                <p className="font-bold text-lg mt-2">₹{amount.toFixed(2)}</p>
            </div>
        </div>
    )
}
