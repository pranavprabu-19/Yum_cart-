
import nodemailer from "nodemailer";

const fetchTransporter = () => {
    // If you have environment variables set, use them
    if (process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD) {
        return nodemailer.createTransport({
            service: "gmail", // specific to google, or use host/port
            auth: {
                user: process.env.EMAIL_SERVER_USER,
                pass: process.env.EMAIL_SERVER_PASSWORD,
            },
        });
    }

    // Default or Fallback (Ethereal or just Console Logging wrapper)
    // For this specific request, checking credentials is key.
    // We will return null if no credentials so we can log to console instead.
    return null;
};

const sendEmail = async (to: string, subject: string, html: string) => {
    const transporter = fetchTransporter();

    if (!transporter) {
        console.log("----------------------------------------");
        console.log(`[Mock Email] To: ${to}`);
        console.log(`[Mock Email] Subject: ${subject}`);
        console.log(`[Mock Email] Body: ${html}`);
        console.log("----------------------------------------");
        console.log("To send real emails, set EMAIL_SERVER_USER and EMAIL_SERVER_PASSWORD in .env");
        return;
    }

    try {
        const info = await transporter.sendMail({
            from: `"YumCart" <${process.env.EMAIL_SERVER_USER}>`,
            to,
            subject,
            html,
        });
        console.log("Message sent: %s", info.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

export const sendLoginNotification = async (email: string, name?: string) => {
    const subject = "Login Alert - YumCart";
    const html = `
        <div style="font-family: sans-serif; padding: 20px;">
            <h2>Welcome back, ${name || "User"}!</h2>
            <p>You have successfully logged into your YumCart account.</p>
            <p>If this wasn't you, please contact support immediately.</p>
            <br/>
            <p>Happy Eating! 🍔</p>
        </div>
    `;
    await sendEmail(email, subject, html);
};

export const sendOrderConfirmation = async (email: string, orderId: string, total: number) => {
    const subject = `Order Confirmation #${orderId.slice(-6).toUpperCase()}`;
    const html = `
        <div style="font-family: sans-serif; padding: 20px;">
            <h2>Order Placed Successfully!</h2>
            <p>Thank you for ordering with YumCart.</p>
            <p><strong>Order ID:</strong> ${orderId}</p>
            <p><strong>Total Amount:</strong> ₹${total.toFixed(2)}</p>
            <p>We are preparing your food now.</p>
            <br/>
            <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/order/${orderId}" style="background: #ea580c; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Track Order</a>
        </div>
    `;
    await sendEmail(email, subject, html);
};

export const sendDeliveryNotification = async (email: string, orderId: string) => {
    const subject = `Order Delivered! - #${orderId.slice(-6).toUpperCase()}`;
    const html = `
        <div style="font-family: sans-serif; padding: 20px;">
            <h2>Your Order has Arrived! 🛵</h2>
            <p>Your order #${orderId} has been delivered successfully.</p>
            <p>Enjoy your meal!</p>
            <br/>
            <p>Please rate your experience on the app.</p>
            <p>Team YumCart</p>
        </div>
    `;
    await sendEmail(email, subject, html);
};
