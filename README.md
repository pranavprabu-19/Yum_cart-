# 🍔 YumCart - Advanced Food Delivery Application

YumCart is a feature-rich, modern food delivery web application built for the **Indian market**. It combines a seamless user interface with powerful AI capabilities and multiple payment integrations to deliver a premium ordering experience.

## 🚀 Key Features

### 🤖 AI-Powered Experience

- **YumBot Assistant**: A smart AI companion powered by **Google Gemini 2.0 Flash**.
- **Context-Aware**: Knows your location, cart contents, and order history.
- **Visual Interactions**: Asks for menus? YumBot replies with visual food cards, not just text.
- **Voice Search**: Integrated voice commands for hands-free ordering.

### 💳 Comprehensive Payment Suite

- **Razorpay**: Native Indian payment gateway integration for UPI, Cards, and Netbanking.
- **Google Pay**: Direct web integration for quick checkout.
- **PayPal**: International payment support.
- **YumWallet**: Built-in digital wallet for instant payments and rewards.
- **Cash on Delivery**: Traditional payment option support.

### 📍 Location & Logistics

- **Real-Time Distance**: Calculates exact distance between user and restaurants.
- **Smart ETA**: Estimates delivery time based on distance, prep time, and simulated traffic.
- **India-Specific**: Tailored for Indian addresses, taxes (GST), and currency (₹).

### 🛠 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router)
- **Database**: Prisma ORM (SQLite/PostgreSQL compatible)
- **Styling**: Tailwind CSS with Framer Motion animations.
- **Auth**: NextAuth.js for secure authentication.
- **AI**: Google Generative AI SDK (@google/generative-ai).

## ⚡ Getting Started

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Setup Environment**
   Create a `.env` file with:
   - `GEMINI_API_KEY`
   - `RAZORPAY_KEY_ID` & `SECRET`
   - `NEXTAUTH_SECRET`
   - `DATABASE_URL`
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
   - `NEXT_PUBLIC_TRACKING_SOCKET_URL`
   - `NEXT_PUBLIC_TRACKING_SOCKET_TOKEN`
   - `TRACKING_SOCKET_PORT`
   - `TRACKING_SOCKET_ALLOWED_ORIGINS`
   - `TRACKING_SOCKET_TOKEN`

3. **Run Development Server**

   ```bash
   npm run dev
   ```

4. **Seed Database**

   ```bash
   npx prisma db seed
   ```

### Realtime Tracking Notes

- Ensure Google Maps JavaScript API and Directions API are enabled for the key used by `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
- Restrict the Google Maps key by HTTP referrer in production and only allow required APIs.
- Set `TRACKING_SOCKET_ALLOWED_ORIGINS` to explicit domains in production (avoid `*`).
- Keep `TRACKING_SOCKET_TOKEN` and `NEXT_PUBLIC_TRACKING_SOCKET_TOKEN` in sync between relay and clients.

## 📱 Mobile Testing

### Quick Start for Mobile Testing

1. **Get your local IP address:**

   ```bash
   npm run ip
   ```

2. **Start server for mobile access:**

   ```bash
   npm run dev:mobile
   ```

3. **Access on mobile device:**
   - Connect mobile to same Wi-Fi network
   - Open browser and go to: `http://YOUR_IP:3000`
   - Use the IP shown by `npm run ip`

For detailed mobile testing instructions, see [MOBILE_TESTING.md](./MOBILE_TESTING.md)

## 📱 User Flow

1. **Browse**: Filter restaurants by category or search via AI.
2. **Order**: Add items to cart with dynamic tax calculation.
3. **Pay**: Choose from 5+ payment methods including Wallet and GPay.
4. **Track**: Monitor order status in real-time.

Built with ❤️ using Next.js and AI.
