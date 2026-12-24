# Nature's Wig Shop — Frontend Storefront (`prodev-ecommerce-frontend`)

Modern React + TypeScript storefront and staff CMS dashboard for **Nature's Wig Shop**, powered by **Vite**, **Redux Toolkit**, **Tailwind CSS**, and **React Router**.

---

## Key Features

* **Customer Storefront:** Responsive catalog with category navigation, debounced search, dynamic promo ticker, hero slides, price/stock filters, multi-currency switcher (with live exchange rates), and detailed product pages with customization options and reviews.
* **Shopping Bag & Checkout:** Persistent cart drawer with weight-based international shipping calculation, country flags, Paystack online payment, and manual bank transfer / remittance options.
* **Customer Accounts:** Account dropdown in the navbar with Sign In (`/login`), Create Account (`/signup`), Order History dashboard (`/account` powered by `GET /api/orders/my-orders/`), and WhatsApp-assisted Order Tracking (`/track-order`).
* **Staff & Owner Portal:** Protected portal at `/staff/login` and `/staff/dashboard` for managing products, orders, shipping zones, payment channels, promos, hero slides, and staff accounts.

---

## Tech Stack

* **Core:** React, TypeScript, Vite
* **State Management:** Redux Toolkit (`products`, `categories`, `cart`, `locale`, `auth`)
* **Routing & HTTP:** React Router, Axios (`src/api/axiosClient.ts`)
* **Styling & Icons:** Tailwind CSS, Lucide React
* **Deployment:** Vercel (`vercel.json`)

---

## Project Structure

```text
prodev-ecommerce-frontend/
├── public/               # Static SVGs, logos, favicon
├── src/
│   ├── api/              # Axios client & error helpers
│   ├── components/
│   │   ├── catalog/      # FilterSidebar, ProductCard, ProductReviewsSection, SortBar
│   │   ├── common/       # BrandLogo, ErrorBanner
│   │   └── layout/       # Navbar, Footer, CartDrawer
│   ├── hooks/            # Custom hooks (useCurrency)
│   ├── pages/            # Catalog, ProductDetail, CustomerAuth, Account, TrackOrder, Staff*
│   ├── store/            # Redux store & slices
│   ├── types/            # TypeScript interfaces
│   └── App.tsx           # Route definitions
├── .env.example
├── package.json
├── vercel.json
└── vite.config.ts
```

---

## Local Setup & Installation

### 1. Clone & Install Dependencies
```bash
git clone [https://github.com/fazzy12/prodev.git](https://github.com/fazzy12/prodev.git)
cd prodev/prodev-ecommerce-frontend
npm ci
```

### 2. Configure Environment Variables
Create a `.env` file in `prodev-ecommerce-frontend/` (pointing to your local Django server or the live Render API):

```env
# Local backend
VITE_API_BASE_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)

# Or point directly to the live backend:
# VITE_API_BASE_URL=[https://prodev-ecommerce-backend.onrender.com/api](https://prodev-ecommerce-backend.onrender.com/api)
```

### 3. Run the Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173/`).

### 4. Build for Production (Type-Check + Bundle)
```bash
npm run build
```

---

## Using the App Online (Vercel)

1. Set **`VITE_API_BASE_URL`** in your Vercel project's **Environment Variables** to:
   ```text
   [https://prodev-ecommerce-backend.onrender.com/api](https://prodev-ecommerce-backend.onrender.com/api)
   ```
2. **Customer Routes:**
   * `/` — Storefront & catalog
   * `/login` & `/signup` — Customer authentication
   * `/account` — Signed-in customer order history
   * `/track-order` — Guest order status via WhatsApp concierge
3. **Staff / Owner Routes:**
   * `/staff/login` — Staff & owner sign-in (uses email + password)
   * `/staff/dashboard` — Store management CMS

---

## Available Scripts

* `npm run dev` — Start Vite dev server with hot reload
* `npm run build` — Run TypeScript type checking (`tsc -b`) and build production bundle (`vite build`)
* `npm run lint` — Run ESLint
* `npm run preview` — Preview the production build locally