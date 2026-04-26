import { NextRequest, NextResponse } from "next/server"
import { auth } from "@yum-cart/auth"
import prisma from "@yum-cart/database"
import { generateInvoiceHTML, generateInvoiceNumber, calculateGST } from "@yum-cart/lib"

export async function POST(request: NextRequest) {
    try {
        const session = await auth()
        if (!session?.user?.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }

        const { orderId } = await request.json()

        if (!orderId) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 })
        }

        // Get order with all details
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: true,
                restaurant: true,
                items: {
                    include: { menuItem: true }
                },
                invoice: true
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        // Check if invoice already exists
        if (order.invoice) {
            return NextResponse.json({
                success: true,
                invoice: order.invoice,
                message: "Invoice already exists"
            })
        }

        // Calculate GST
        const subtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        const gst = calculateGST(subtotal)

        // Generate invoice number
        const invoiceNumber = generateInvoiceNumber("YC")

        // Create invoice record
        const invoice = await prisma.invoice.create({
            data: {
                invoiceNumber,
                orderId: order.id,
                customerName: order.user.name,
                customerEmail: order.user.email,
                customerPhone: order.user.phone,
                customerAddress: order.deliveryAddress || order.user.address || "N/A",
                restaurantName: order.restaurant.name,
                restaurantGstin: order.restaurant.gstin,
                restaurantFssai: order.restaurant.fssaiLicense,
                restaurantAddress: order.restaurant.address,
                restaurantPhone: order.restaurant.phone,
                subtotal,
                cgst: gst.cgst,
                sgst: gst.sgst,
                igst: gst.igst,
                deliveryFee: order.deliveryFee,
                deliveryGst: order.deliveryFee * 0.18, // 18% GST on delivery
                packagingFee: order.packagingFee,
                discount: order.discount,
                total: order.total,
                upiId: order.restaurant.upiId,
                status: "GENERATED"
            }
        })

        // Generate HTML
        const invoiceHTML = await generateInvoiceHTML({
            invoiceNumber: invoice.invoiceNumber,
            invoiceDate: invoice.createdAt,
            orderId: order.id,
            customerName: invoice.customerName,
            customerPhone: invoice.customerPhone || undefined,
            customerEmail: invoice.customerEmail || undefined,
            customerAddress: invoice.customerAddress,
            restaurantName: invoice.restaurantName,
            restaurantAddress: invoice.restaurantAddress,
            restaurantPhone: invoice.restaurantPhone || undefined,
            restaurantGstin: invoice.restaurantGstin || undefined,
            restaurantFssai: invoice.restaurantFssai || undefined,
            items: order.items.map(item => ({
                name: item.menuItem.name,
                quantity: item.quantity,
                price: item.price,
                hsn: "9963" // Restaurant services HSN code
            })),
            subtotal: invoice.subtotal,
            cgst: invoice.cgst,
            sgst: invoice.sgst,
            igst: invoice.igst,
            deliveryFee: invoice.deliveryFee,
            deliveryGst: invoice.deliveryGst,
            packagingFee: invoice.packagingFee,
            discount: invoice.discount,
            total: invoice.total,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            upiId: invoice.upiId || undefined
        })

        return NextResponse.json({
            success: true,
            invoice,
            invoiceHTML,
            message: "Invoice generated successfully"
        })

    } catch (error: any) {
        console.error("Invoice generation error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to generate invoice" },
            { status: 500 }
        )
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const orderId = searchParams.get("orderId")

        if (!orderId) {
            return NextResponse.json({ error: "Order ID required" }, { status: 400 })
        }

        const invoice = await prisma.invoice.findUnique({
            where: { orderId }
        })

        if (!invoice) {
            return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
        }

        // Get order details for HTML generation
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: { menuItem: true }
                }
            }
        })

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 })
        }

        // Generate HTML
        const invoiceHTML = await generateInvoiceHTML({
            invoiceNumber: invoice.invoiceNumber,
            invoiceDate: invoice.createdAt,
            orderId: order.id,
            customerName: invoice.customerName,
            customerPhone: invoice.customerPhone || undefined,
            customerEmail: invoice.customerEmail || undefined,
            customerAddress: invoice.customerAddress,
            restaurantName: invoice.restaurantName,
            restaurantAddress: invoice.restaurantAddress,
            restaurantPhone: invoice.restaurantPhone || undefined,
            restaurantGstin: invoice.restaurantGstin || undefined,
            restaurantFssai: invoice.restaurantFssai || undefined,
            items: order.items.map(item => ({
                name: item.menuItem.name,
                quantity: item.quantity,
                price: item.price,
                hsn: "9963"
            })),
            subtotal: invoice.subtotal,
            cgst: invoice.cgst,
            sgst: invoice.sgst,
            igst: invoice.igst,
            deliveryFee: invoice.deliveryFee,
            deliveryGst: invoice.deliveryGst,
            packagingFee: invoice.packagingFee,
            discount: invoice.discount,
            total: invoice.total,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            upiId: invoice.upiId || undefined
        })

        return NextResponse.json({
            success: true,
            invoice,
            invoiceHTML
        })

    } catch (error: any) {
        console.error("Invoice fetch error:", error)
        return NextResponse.json(
            { error: error.message || "Failed to fetch invoice" },
            { status: 500 }
        )
    }
}
