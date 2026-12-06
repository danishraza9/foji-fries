# FOJI FRIES — Full-Stack Restaurant Website

**Tagline:** *Crispy Bites, Happy Vibes!*  
**Service Model:** **PICKUP ONLY — NO HOME DELIVERY**  
**Operating Hours:** **5:00 PM – 2:00 AM**

A production-quality, mobile-first full-stack web application for **FOJI FRIES**, built with **React + TypeScript**, **Tailwind CSS**, **Lucide icons**, **Node.js + Express**, **WhatsApp Pickup Checkout**, **Firebase Google Authentication**, and **SQLite**.

---

## Key Features

- **Premium Casual Food-Café Design:** Uses the official FOJI FRIES logo (unchanged) and exact brand palette (`#9F3034` Muted Burgundy, `#FAF5ED` Warm Cream, `#D9AD63` Soft Gold, `#FFFDF9` White, `#302724` Charcoal).
- **Complete Pages & Sections:** Home, Menu, Food Gallery (with interactive Lightbox), About Us, Pickup Information, Contact Us, Cart Drawer & Checkout, and protected Admin Dashboard.
- **Official Menu & Persistent Cart:**
  - **Flavoured Fries** (`Malai Boti`, `Tikka`, `Afghani`, `Spicy`) — Small `Rs. 200` / Large `Rs. 350`
  - **Cheese Fries** — Small `Rs. 400` / Large `Rs. 500`
  - **Pizza Fries** — Small `Rs. 550` / Large `Rs. 700`
  - **Loaded Potato** — `Rs. 500` (single standard portion)
  - **Drinks** (`Black`, `White`, `Orange`) — Regular `Rs. 100` / 345ml `Rs. 120` / 500ml `Rs. 150`
  - Cart persists locally via `localStorage` and validates all required flavour, drink type, and size selections.
- **WhatsApp Pickup Checkout (`+923181369233`):**
  - Validates order items and recalculates authoritative PKR prices on the Node.js server (`POST /api/orders`).
  - Generates a formatted WhatsApp pickup message and opens `https://wa.me/923181369233`.
  - Clearly informs the customer that they must manually send the message and wait for FOJI FRIES to confirm the order and pickup availability.
- **Firebase Auth & SQLite Admin Dashboard (`/admin`):**
  - Protected by Google Sign-In and restricted to one explicitly configured authorized admin email (`VITE_ADMIN_EMAIL` / `ADMIN_EMAIL`).
  - Manage pickup orders, update order statuses (`Pending`, `Accepted`, `Preparing`, `Ready for Pickup`, `Completed`), view order history and totals, and add/edit/deactivate menu items.
- **PWA Support:** Includes `public/manifest.webmanifest`, service worker (`public/sw.js`), and icons derived from the official FOJI FRIES logo.

---

## Project Structure

```text
├── index.html                  # SEO, Open Graph, PWA manifest & typography
├── package.json                # Dependencies and scripts
├── firebase.json               # Firebase CLI configuration
├── data/foji-fries.sqlite      # Local SQLite application database (created automatically)
├── .env.example                # Environment variable template
├── public/
│   ├── manifest.webmanifest    # Progressive Web App manifest
│   ├── sw.js                   # Service worker
│   ├── assets/
│   │   ├── foji-fries-logo.jpg # Official uploaded FOJI FRIES logo
│   │   └── gallery/            # Place genuine FOJI FRIES product photos here
│   └── icons/                  # PWA icons
├── server/
│   ├── index.ts                # Express server (API + Vite middleware / dist/)
│   ├── config/firebaseAdmin.ts # Server-side Firebase Admin auth initialization
│   ├── config/sqlite.ts        # SQLite schema and data access
│   ├── data/officialMenu.ts    # Authoritative official menu catalog
│   ├── middleware/auth.ts      # Firebase ID token + authorized admin email guard
│   ├── routes/menu.ts          # Public menu + Admin menu CRUD & seed routes
│   ├── routes/orders.ts        # Validated order submission + Admin order routes
│   └── services/orderValidation.ts # Server-side PKR pricing & payload validation
└── src/
    ├── config/brand.ts         # Brand constants, contact links, pickup policy
    ├── data/menu.ts            # Official FOJI FRIES menu items
    ├── data/gallery.ts         # Genuine FOJI FRIES gallery manifest
    ├── lib/firebase.ts         # Firebase Web SDK (supports AI Studio applet config & .env)
    ├── lib/api.ts              # Typed API client
    ├── lib/whatsapp.ts         # WhatsApp pickup message formatter
    ├── context/                # Cart, Menu, Auth, and Toast providers
    ├── components/             # Navbar, AnnouncementBar, ProductCard, CartDrawer, Lightbox, Footer
    └── pages/                  # Home, Menu, Gallery, About, Pickup, Contact, Checkout, Admin
```

---

## Setup & Configuration

### 1. Prerequisites

- **Node.js 20+** and **npm** installed.
- A **Firebase project** with **Authentication (Google provider)** enabled for admin sign-in.
- SQLite is embedded; no separate database server is required.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `.env` with your real values:

1. **Google Maps Listing URL:** Set `VITE_GOOGLE_MAPS_URL` to your official FOJI FRIES Google Maps listing URL.
2. **Authorized Admin Email:** Replace `admin@fojifries.example` in `VITE_ADMIN_EMAIL` and `ADMIN_EMAIL` inside `.env`.
3. **Firebase Web Config:** Fill in `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.
   - *Google AI Studio Build Mode note:* When Google AI Studio's native Firebase integration generates `public/firebase-applet-config.json`, `src/lib/firebase.ts` detects and loads it automatically.
4. **Firebase Admin SDK (Server-Side Only):** Download a Firebase service account JSON from *Firebase Console → Project Settings → Service Accounts* and set `FIREBASE_SERVICE_ACCOUNT_JSON` (or `GOOGLE_APPLICATION_CREDENTIALS`) in `.env`. **Never expose this key in `VITE_*` variables or commit it to Git.**

### 4. SQLite Database

The server creates `data/foji-fries.sqlite` and initializes the official menu automatically. Set `SQLITE_DB_PATH` in `.env` to choose a different location. Back up this file regularly; it contains menu, order, and customer feedback data.

### 5. Add Genuine FOJI FRIES Product Photographs

Per brand guidelines, no random stock food photos are included. Place your genuine FOJI FRIES photographs into `public/assets/gallery/`:

- `public/assets/gallery/flavoured-fries.jpg`
- `public/assets/gallery/cheese-fries.jpg`
- `public/assets/gallery/pizza-fries.jpg`
- `public/assets/gallery/loaded-potato.jpg`
- `public/assets/gallery/drinks.jpg`

The Food Gallery automatically detects and renders them in both the responsive grid and the Lightbox. You can also set product photo paths/URLs per menu item directly in the Admin Dashboard.

---

## Running Locally

### Development Mode (Frontend + Node.js API on Port 3000)

```bash
npm run dev
```

Open `http://localhost:3000`.

### Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm start
```

---

## Using in Google AI Studio Build Mode

1. Enable Firebase if the Google AI Studio Firebase integration setup card appears.
2. Ensure Google Sign-In is enabled in Firebase Authentication and add your Build Mode preview domain to **Firebase Console → Authentication → Settings → Authorized domains**.
3. Set `ADMIN_EMAIL`, `VITE_ADMIN_EMAIL`, and `VITE_GOOGLE_MAPS_URL` in your environment configuration.
4. Sign in at `/admin` with your authorized Google account. The menu, orders, and reviews are stored in SQLite.

---

## Deployment Options

- **Google Cloud Run / Render / Railway:** Run `npm run build` as the build command and `npm start` as the start command with environment variables configured in the host dashboard.
- **Firebase Hosting (Static Frontend) + Cloud Run (API):** Deploy `dist/` via `firebase deploy --only hosting` and point `/api/**` rewrites to your Cloud Run Node.js backend service.
