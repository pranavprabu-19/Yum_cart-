# YumCart Enhancement Plan

This document outlines a strategic roadmap for elevating the YumCart platform across Server (Backend), Client (Frontend), and Mobile App domains.

## 🚀 Server & Backend Enhancements

### 1. Database Scalability (PostgreSQL)
*   **Current**: SQLite (good for dev/low traffic).
*   **Enhancement**: Migrate to **PostgreSQL**.
*   **Why**: SQLite lacks concurrency (locking the DB on writes) which is fatal for a delivery app where orders/drivers update status constantly. Postgres handles concurrent read/writes efficiently.

### 2. High-Performance Caching (Redis)
*   **Enhancement**: Implement **Redis** (local or Upstash).
*   **Why**:
    *   **Menu Caching**: Restaurant menus rarely change but are read thousands of times. Serving them from Redis is ~10-50x faster than DB queries.
    *   **Session Management**: Faster auth checks.
    *   **Rate Limiting**: Protect your API from abuse.

### 3. Asynchronous Job Queue (BullMQ)
*   **Enhancement**: Process heavy tasks in the background.
*   **Use Cases**:
    *   Sending Order Confirmation Emails/SMS.
    *   Generating Monthly Invoices/PDFs.
    *   Image resizing/optimization for restaurant uploads.
*   **Benefit**: User requests complete instantly; "heavy lifting" happens invisibly.

---

## 💻 Frontend & Website Enhancements

### 1. Progressive Web App (PWA)
*   **Enhancement**: Make the website installable.
*   **Benefit**: Users can "install" YumCart on their phone without the App Store.
*   **Features**:
    *   Offline mode (view past orders, browse cached menus).
    *   Removes browser chrome (looks like a native app).
    *   Home screen icon.

### 2. Performance Optimization
*   **Bundle Analysis**: Use `@next/bundle-analyzer` to find and shrink large JS chunks.
*   **Lazy Loading**: Heavily use `next/dynamic` for heavy components (e.g., Leaflet maps, detailed charts) so they only load when visible.
*   **Skeleton Loaders**: Improve perceived speed by showing skeletons instead of spinners while data fetches.

### 3. SEO & Accessibility
*   **SEO**: Implement JSON-LD Structured Data for "Restaurant" and "Menu" schemas. This helps Google display rich snippets (prices, ratings) in search results.
*   **Accessibility**: Continue expanding the A11y menu (Screen Reader support, Keyboard navigation improvements).

---

## 📱 Mobile App Features (Shared with PWA)

### 1. Native Push Notifications
*   **Enhancement**: Integrate Firebase Cloud Messaging (FCM) or OneSignal.
*   **Why**: "Your food is here!" is critical. Users might miss in-app toasts if the phone is locked. Service Workers can handle this in PWA.

### 2. Real-Time Geolocation Tracking
*   **Enhancement**: Enhanced tracking with smooth interpolation.
*   **Implementation**: Instead of snapping markers to new coordinates, animate the movement for a "Uber-like" smooth car movement on the map.

### 3. Biometric Logic (Passkeys)
*   **Enhancement**: Utilize WebAuthn for "Sign in with FaceID/TouchID".
*   **Benefit**: frictionless login experience, higher security than passwords.

---

## 🛠 DevOps & Reliability

*   **Error Tracking (Sentry)**: Catch crashes in production before users report them.
*   **E2E Testing (Playwright)**: Automated tests that "buy a pizza" every time you commit code, ensuring you never break the core revenue flow.

## 🗓 Suggested Next Steps

1.  **[DONE] PWA Support**: Website is now installable.
2.  **[SKIPPED] PostgreSQL Migration**: DB tools missing, but SQLite optimized with WAL mode.
3.  **[DONE] Push Notifications**: FCM integrated.
4.  **[DONE] Real-Time Geolocation**: Smoother driver tracking implemented & Verified.
5.  **[DONE] SEO & Accessibility**: JSON-LD Structured Data added.
6.  **[DONE] Performance**: Bundle optimization (imports) & Lazy loading implemented.
7.  **[DONE] WhatsApp Integration**: Driver-Customer messaging link added.
8.  **[NEXT] Biometric Authentication**: WebAuthn for FaceID/TouchID.
9.  **[TODO] Restaurant/Admin Dashboard**: Manage menu and orders.
