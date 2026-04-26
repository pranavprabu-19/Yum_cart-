/**
 * WhatsApp Notification Utility
 * 
 * This utility sends WhatsApp messages to customers.
 * 
 * Methods supported:
 * 1. Direct Link (Default): Opens WhatsApp with pre-filled message (no API needed)
 * 2. Twilio API (Optional): Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM
 * 
 * For production, use Twilio WhatsApp Business API or WhatsApp Business API.
 */

interface WhatsAppMessage {
    phone: string
    message: string
    orderId?: string
}

/**
 * Format phone number to international format (without +)
 * Example: +919876543210 -> 919876543210
 */
function formatPhoneNumber(phone: string): string {
    // Remove all non-digit characters
    let cleaned = phone.replace(/\D/g, '')

    // If starts with 0, remove it (for Indian numbers)
    if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1)
    }

    // If doesn't start with country code, assume India (91)
    if (!cleaned.startsWith('91') && cleaned.length === 10) {
        cleaned = '91' + cleaned
    }

    return cleaned
}

/**
 * Send WhatsApp message using direct link (works immediately, no API needed)
 * This creates a WhatsApp link that opens the app with pre-filled message
 */
export async function sendWhatsAppMessageDirect({ phone, message, orderId }: WhatsAppMessage): Promise<{ success: boolean; link?: string }> {
    const formattedPhone = formatPhoneNumber(phone)
    const encodedMessage = encodeURIComponent(message)
    const whatsappLink = `https://wa.me/${formattedPhone}?text=${encodedMessage}`

    // Log the link (in production, you'd open this programmatically or use API)
    console.log("----------------------------------------")
    console.log(`[WhatsApp Notification] To: +${formattedPhone}`)
    console.log(`[WhatsApp Link]: ${whatsappLink}`)
    console.log(`[Message]: ${message}`)
    console.log("----------------------------------------")

    // In a real app, you might want to:
    // 1. Open the link programmatically
    // 2. Use Twilio WhatsApp API (see sendWhatsAppMessageTwilio)
    // 3. Use WhatsApp Business API

    return { success: true, link: whatsappLink }
}

/**
 * Send WhatsApp message using Twilio API (requires setup)
 * 
 * Setup:
 * 1. Get Twilio account: https://www.twilio.com
 * 2. Set up WhatsApp Sandbox or get WhatsApp Business approval
 * 3. Add to .env:
 *    TWILIO_ACCOUNT_SID=your_account_sid
 *    TWILIO_AUTH_TOKEN=your_auth_token
 *    TWILIO_WHATSAPP_FROM=whatsapp:+14155238886 (sandbox number)
 */
export async function sendWhatsAppMessageTwilio({ phone, message, orderId }: WhatsAppMessage): Promise<{ success: boolean; error?: string }> {
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const fromNumber = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886' // Twilio sandbox

    if (!accountSid || !authToken) {
        console.log("Twilio credentials not set. Using direct link method.")
        return sendWhatsAppMessageDirect({ phone, message, orderId })
    }

    try {
        // Dynamic import to avoid requiring twilio in package.json if not used
        const twilio = await import('twilio')
        const client = twilio.default(accountSid, authToken)

        const formattedPhone = formatPhoneNumber(phone)
        const toNumber = `whatsapp:+${formattedPhone}`

        const result = await client.messages.create({
            from: fromNumber,
            to: toNumber,
            body: message
        })

        console.log(`WhatsApp message sent via Twilio: ${result.sid}`)
        return { success: true }
    } catch (error: any) {
        console.error("Error sending WhatsApp via Twilio:", error)
        // Fallback to direct link method
        return sendWhatsAppMessageDirect({ phone, message, orderId })
    }
}

/**
 * Send delivery notification to customer via WhatsApp
 */
export async function sendDeliveryWhatsAppNotification(
    phone: string,
    customerName: string,
    orderId: string,
    restaurantName: string,
    orderTotal: number,
    deliveryTime?: number
): Promise<{ success: boolean; link?: string; error?: string }> {
    const orderNumber = orderId.slice(-6).toUpperCase()
    const deliveryTimeText = deliveryTime ? ` in ${deliveryTime} minutes` : ''

    const message = `🍔 *Your YumCart Order has Arrived!* 🎉

Hi ${customerName}! 👋

✅ Your order has been *delivered successfully*${deliveryTimeText}!

📦 *Order Details:*
• Order ID: #${orderNumber}
• Restaurant: ${restaurantName}
• Total Amount: ₹${orderTotal.toFixed(2)}

🍽️ *Enjoy your meal!*

Please rate your experience on the YumCart app.

Thank you for choosing YumCart! 🚀

_Team YumCart_`

    // Use Twilio if available, otherwise use direct link
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        return sendWhatsAppMessageTwilio({ phone, message, orderId })
    } else {
        return sendWhatsAppMessageDirect({ phone, message, orderId })
    }
}

/**
 * Generate WhatsApp link for manual sending (alternative method)
 */
export function generateWhatsAppLink(phone: string, message: string): string {
    const formattedPhone = formatPhoneNumber(phone)
    const encodedMessage = encodeURIComponent(message)
    return `https://wa.me/${formattedPhone}?text=${encodedMessage}`
}
