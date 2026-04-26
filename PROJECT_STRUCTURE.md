# Project Structure Documentation

This document provides an overview of the file and folder structure for the Yum-Cart project (Next.js 15).

## Top-Level Directory

| Directory/File | Description |
| :--- | :--- |
| **`app/`** | Contains the Next.js App Router pages and layouts. |
| **`actions/`** | Server Actions for backend logic and data mutations. |
| **`components/`** | Reusable React UI components. |
| **`lib/`** | Utility functions, libraries, and shared helpers. |
| **`prisma/`** | Database schema (`schema.prisma`), migrations, and seed scripts. |
| **`public/`** | Static assets like images and icons. |
| **`actions/`** | Server-side actions for form handling and data updates. |
| `package.json` | Project dependencies and scripts. |
| `next.config.ts` | Next.js configuration. |
| `globals.css` | Global styles and Tailwind directives (`app/globals.css`). |

---

## 📂 `app/` (Application Routes)

This directory defines the routes of the application.

- **`(auth)/`**: Route group for authentication pages (Login, Register).
- **`admin/`**: Admin dashboard and management pages.
- **`api/`**: API routes (e.g., for webhooks or external integrations).
- **`cart/`**: Shopping cart page.
- **`checkout/`**: Checkout process page.
- **`driver/`**: Driver-specific interface and dashboard.
- **`order/`**: Order details and tracking pages.
- **`profile/`**: User profile settings and management.
- **`restaurant/`**: Individual restaurant pages.

## 📂 `actions/` (Server Actions)

Contains server-side functions called directly from components.

- `auth.ts`: Authentication actions (login, register).
- `cart.ts`: Cart management (add/remove items).
- `orders.ts` / `create-order.ts`: Order creation and retrieval logic.
- `chat.ts`: AI or Support chat functionality.
- `reviews.ts`: Handling user reviews.
- `wallet.ts`: Wallet balance and transaction logic.
- `notifications.ts`: logic for sending notifications.

## 📂 `components/` (UI Components)

Reusable UI elements used throughout the application.

- **`ui/`**: Base UI components (likely Shadcn UI) like buttons, inputs, dialogs.
- `navbar.tsx` / `mobile-menu.tsx`: Navigation components.
- `search-bar.tsx` / `voice-search.tsx`: Search functionality.
- `restaurant-card.tsx` / `menu-item-card.tsx`: Display cards for core entities.
- `orders/`: Components related to order history and status.
- `cart/`: Components for cart display (likely within `ui` or separate).
- `map-*.tsx`: Google Maps or Leaflet integration components.

## 📂 `lib/` (Utilities)

Helper functions and third-party library configurations.

- `prisma.ts`: Prisma client instance.
- `utils.ts`: General utility functions (e.g., class name merging).
- `auth.ts` / `jwt.ts`: Auth helpers (sometimes here or in root).
- `email.ts`: Email sending logic (Nodemailer/Resend).
- `whatsapp.ts`: WhatsApp integration logic.
- `firebase.ts`: Firebase configuration (if used).

## 📂 `prisma/` (Database)

- **`schema.prisma`**: The single source of truth for the database schema.
- **`migrations/`**: History of database changes.
- **`seed.ts`**: Main script to populate the database with initial data.
