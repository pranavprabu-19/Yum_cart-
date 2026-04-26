# 📱 WhatsApp Notification Setup Guide

## Overview

YumCart sends WhatsApp notifications to customers when their order is delivered. The system supports two methods:

1. **Direct Link Method** (Default - Works Immediately)
   - Opens WhatsApp with pre-filled message
   - No API setup required
   - Works for testing and small scale

2. **Twilio WhatsApp API** (Recommended for Production)
   - Automated message sending
   - Requires Twilio account setup
   - Better for production use

## 🚀 Quick Start - Direct Link Method (Default)

**This works immediately with no setup!**

When a delivery is completed, the system will:

1. Log a WhatsApp link in the console
2. The link contains a pre-filled message
3. You can manually open the link or integrate it into your workflow

**Example Output:**

```text
[WhatsApp Notification] To: +919876543210
[WhatsApp Link]: https://wa.me/919876543210?text=Your%20order%20has%20arrived...
[Message]: Your order has been delivered...
```

## 🔧 Method 1: Direct Link (Current - No Setup Needed)

This method is already active and working. It generates WhatsApp links that can be:

- Logged to console (current behavior)
- Opened programmatically in a new window
- Integrated with mobile app deep links
- Used with WhatsApp Business tools

**Advantages:**

- ✅ No API setup required
- ✅ Works immediately
- ✅ No costs
- ✅ Simple implementation

**Limitations:**

- Requires manual action or additional integration
- Best for testing or small scale

## 🏢 Method 2: Twilio WhatsApp API (Production Ready)

For automated WhatsApp messaging in production, use Twilio WhatsApp API.

### Step 1: Create Twilio Account

1. Sign up at <https://www.twilio.com>
2. Get your Account SID and Auth Token from the dashboard

### Step 2: Set Up WhatsApp Sandbox

1. Go to Twilio Console → Messaging → Try it out → Send a WhatsApp message
2. Follow instructions to join the WhatsApp Sandbox
3. You'll get a sandbox number like: `whatsapp:+14155238886`

### Step 3: Configure Environment Variables

Add to your `.env` file:

```env
# Twilio WhatsApp Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

### Step 4: Install Twilio SDK (if not already installed)

```bash
npm install twilio
```

### Step 5: Production Setup (Optional)

For production with unlimited numbers:

1. Request WhatsApp Business API access from Twilio
2. Get approved WhatsApp Business Number
3. Update `TWILIO_WHATSAPP_FROM` with your business number

## 📱 WhatsApp Message Format

When an order is delivered, customers receive:

```text
🍔 Your YumCart Order has Arrived! 🎉

Hi [Customer Name]! 👋

✅ Your order has been delivered successfully!

📦 Order Details:
• Order ID: #[ORDER_ID]
• Restaurant: [Restaurant Name]
• Total Amount: ₹[Amount]

🍽️ Enjoy your meal!

Please rate your experience on the YumCart app.

Thank you for choosing YumCart! 🚀

Team YumCart
```

## 🔄 How It Works

1. **Delivery Partner** completes delivery and enters PIN
2. **System** verifies PIN and marks order as DELIVERED
3. **WhatsApp Notification** is sent automatically:

   - Uses Twilio if configured
   - Falls back to direct link method if not

4. **Customer** receives notification on WhatsApp

## 📋 Phone Number Format

The system automatically formats phone numbers:

- Supports: +919876543210, 9876543210, 09876543210
- Automatically adds India country code (91) if missing
- Removes spaces and special characters

## 🧪 Testing

### Test Direct Link Method

1. Complete a delivery
2. Check server console for WhatsApp link
3. Click link to open WhatsApp with pre-filled message

### Test Twilio Method

1. Set up Twilio credentials in `.env`
2. Complete a delivery
3. Check Twilio console for message status
4. Customer should receive WhatsApp message automatically

## 🔒 Security Notes

- Phone numbers are stored securely in database
- WhatsApp messages are sent securely via HTTPS
- No sensitive data in WhatsApp links
- Consider rate limiting for production use

## 💡 Alternative: WhatsApp Business API

For enterprise use, consider:

- **WhatsApp Business API** (Official Meta solution)
- Requires business verification
- Higher message limits
- Better for large scale operations

## 🐛 Troubleshooting

### Messages not sending

1. Check phone number format (must include country code)
2. For Twilio: Verify credentials in `.env`
3. For Twilio: Check sandbox setup and join instructions
4. Check server logs for error messages

### Twilio errors

- Ensure sandbox is set up correctly
- Verify phone numbers are added to sandbox
- Check account balance (Twilio charges apply)
- Review Twilio console for error details

### Direct link not working

- Verify phone number is valid
- Check URL encoding of message
- Ensure WhatsApp is installed on device

## 📞 Support

For issues:

1. Check server logs for detailed error messages
2. Review Twilio documentation: <https://www.twilio.com/docs/whatsapp>
3. Verify environment variables are set correctly

---

**Current Status:** ✅ Direct Link Method Active (No Setup Required)
**Twilio Status:** ⚙️ Available (Requires Setup)

The system is ready to send WhatsApp notifications! 🚀
