# Nature's Wig Shop — Full-Stack E-Commerce Platform

A full-stack e-commerce storefront, order management system, and staff CMS built for **Nature's Wig Shop**. The repository is structured as a monorepo containing a **Django REST Framework** backend and a **React + TypeScript (Vite)** frontend.

---

## Live Links

* **Backend API:** [https://prodev-ecommerce-backend.onrender.com/](https://prodev-ecommerce-backend.onrender.com/)
* **Swagger API Docs:** [https://prodev-ecommerce-backend.onrender.com/api/docs/](https://prodev-ecommerce-backend.onrender.com/api/docs/)
* **OpenAPI Schema:** [https://prodev-ecommerce-backend.onrender.com/api/schema/](https://prodev-ecommerce-backend.onrender.com/api/schema/)

*(Note: The backend is hosted on Render's free tier; the first request after 15 minutes of inactivity may take ~30–50 seconds while the server wakes up.)*

---

## Repository Structure

```text
prodev/
├── .github/workflows/ci.yml        # GitHub Actions CI (Django tests + Vite build)
├── prodev-ecommerce-backend/       # Django 6 + DRF + PostgreSQL / Supabase API
│   └── README.md                   # Detailed backend setup & API reference
├── prodev-ecommerce-frontend/      # React + TypeScript + Vite + Tailwind storefront
│   └── README.md                   # Detailed frontend setup & routes
└── README.md                       # You are here
```

---

## Key Features

* **Customer Storefront:** Browse categories, search and filter products, switch countries/currencies with live exchange rates, customize hair options (length, closure, wigging), and read/submit product reviews.

* **Checkout & Shipping:** Weight-based international shipping zones, Paystack online payments (with webhook verification), and manual bank transfer / remittance channels.

* **Customer Accounts:** Navbar account dropdown with Sign In (`/login`), Create Account (`/signup`), personal Order History (`/account` via `GET /api/orders/my-orders/`), and WhatsApp-assisted Order Tracking (`/track-order`).

* **Staff & Owner CMS Portal:** Role-protected portal (`/staff/login` and `/staff/dashboard`) to manage products, categories, hero slides, promo banners, orders, shipping zones, payment channels, and staff accounts.

* **Production Infrastructure:** Persistent image uploads via **Cloudinary**, production PostgreSQL hosted on **Supabase** (with configurable SSL via `DB_SSL_REQUIRE`), and automated CI checks via **GitHub Actions**.

---

## Quick Start (Local Development)

### 1. Clone the Repository
```bash
git clone [https://github.com/fazzy12/prodev.git](https://github.com/fazzy12/prodev.git)
cd prodev
```

### 2. Run the Backend (`prodev-ecommerce-backend`)
```bash
cd prodev-ecommerce-backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```
Create a `.env` file with your local PostgreSQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSL_REQUIRE=False`, `DEBUG=True`, `SECRET_KEY`), then run:
```bash
python manage.py migrate
python manage.py seed_hair_catalog   # Optional: populate sample catalog
python manage.py createsuperuser
python manage.py runserver
```
Backend runs at `http://127.0.0.1:8000/`. See [`prodev-ecommerce-backend/README.md`](./prodev-ecommerce-backend/README.md) for the full endpoint reference and Supabase/Render deployment details.

### 3. Run the Frontend (`prodev-ecommerce-frontend`)
Open a second terminal:
```bash
cd prodev/prodev-ecommerce-frontend
npm ci
```
Create a `.env` file:
```env
VITE_API_BASE_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)
```
Then start the dev server:
```bash
npm run dev
```
Frontend runs at `http://localhost:5173/`. See [`prodev-ecommerce-frontend/README.md`](./prodev-ecommerce-frontend/README.md) for available scripts and Vercel deployment steps.

---

## CI/CD

Every push and pull request to `main` runs `.github/workflows/ci.yml`:
1. **Django Check & Test Suite** — Spins up a PostgreSQL 16 container (with `DB_SSL_REQUIRE="False"`), runs `python manage.py check`, and executes `python manage.py test --noinput`.
2. **React / Vite Build** — Runs `npm ci` and `npm run build` (`tsc -b && vite build`) to verify TypeScript types and the production bundle.