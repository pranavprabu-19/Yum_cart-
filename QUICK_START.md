# 🚀 YumCart Quick Start Guide

## Step 1: Install Dependencies

```bash
cd yum-cart
npm install
```

## Step 2: Setup Environment Variables

Create a `.env` file with:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

## Step 3: Seed Database (Creates Test Users & Restaurants)

```bash
npx prisma db seed
```

## Step 4: Start Development Server

### For Local Testing

```bash
npm run dev
```

Access at: `http://localhost:3000`

### For Mobile Testing

```bash
npm run dev:mobile
```

Then find your IP and access from mobile device.

## Step 5: Login

### Quick Login Credentials

- **Email:** `test@yumcart.com`
- **Password:** `password`

Or use:

- `guest@yumcart.com` / `password`
- `admin@yumcart.com` / `password`

📝 See [LOGIN_CREDENTIALS.md](./LOGIN_CREDENTIALS.md) for all accounts

---

## 📱 Testing on Mobile

1. **Get your IP address:**

   - Mac: `ipconfig getifaddr en0`
   - Windows: `ipconfig` (look for IPv4 Address)

2. **Start mobile server:**

   ```bash
   npm run dev:mobile
   ```

3. **Access on phone:**

   - Connect phone to same Wi-Fi
   - Open browser: `http://YOUR_IP:3000`
   - Login with credentials above

📖 See [MOBILE_TESTING.md](./MOBILE_TESTING.md) for detailed instructions

---

## 🎯 What to Test

- ✅ Login/Register
- ✅ Browse restaurants
- ✅ Add items to cart
- ✅ Checkout process
- ✅ Mobile menu (hamburger icon)
- ✅ Bottom navigation
- ✅ Profile features
- ✅ Premium features
- ✅ Order tracking

---

## 📚 Documentation

- [LOGIN_CREDENTIALS.md](./LOGIN_CREDENTIALS.md) - All test accounts
- [MOBILE_TESTING.md](./MOBILE_TESTING.md) - Mobile testing guide
- [QUICK_MOBILE_START.md](./QUICK_MOBILE_START.md) - Quick mobile setup
- [README.md](./README.md) - Full documentation

---

**Ready to go!** 🎉
