# Nature's Wig Shop — Backend API

A production-ready RESTful e-commerce backend built with **Django 6**, **Django REST Framework**, **PostgreSQL / Supabase**, **SimpleJWT**, **Cloudinary**, **Paystack**, and **OpenAPI/Swagger**.

---

## Live Deployment

* **Live API Base URL:** [https://prodev-ecommerce-backend.onrender.com/](https://prodev-ecommerce-backend.onrender.com/)
* **Interactive Swagger Documentation:** [https://prodev-ecommerce-backend.onrender.com/api/docs/](https://prodev-ecommerce-backend.onrender.com/api/docs/)
* **OpenAPI Schema:** [https://prodev-ecommerce-backend.onrender.com/api/schema/](https://prodev-ecommerce-backend.onrender.com/api/schema/)

*(Note: Hosted on Render's free tier; the first request after 15 minutes of inactivity may take ~30–50 seconds while the server wakes up.)*

---

## Key Features

* **JWT Authentication & Role-Based Access Control:** Registration, email-based login, token refresh, and profile management via `djangorestframework-simplejwt` with custom permissions (`IsStaffOrReadOnly`, `IsOwnerOnly`) separating shoppers, staff, and the owner.

* **Catalog & CMS Management:** Full CRUD for categories, products (with dynamic customization options, weights, and multi-image support), product reviews, hero slides, and promo banners.

* **Advanced Querying & Indexing:** Filtering by category slug, price range (`min_price`, `max_price`), and stock availability (`in_stock`), full-text search, multi-field sorting (`price`, `created_at`, `name`), pagination, and PostgreSQL B-tree indexes with `select_related`/`prefetch_related`.

* **Orders & Shipping:** Weight-based dynamic shipping zones, manual bank transfer/remittance payment channels, **Paystack** initialization/verification/webhooks, and customer order history (`GET /api/orders/my-orders/`).

* **Cloud Media & Database:** Persistent image storage via **Cloudinary** and production **PostgreSQL** via **Supabase** (with configurable SSL via `DB_SSL_REQUIRE`).

* **Interactive API Documentation:** Auto-generated OpenAPI 3.0 schema and Swagger UI powered by `drf-spectacular`.

---

## Tech Stack

* **Framework:** Python 3.12+, Django, Django REST Framework

* **Database:** PostgreSQL (local & CI) / Supabase Session Pooler (production)

* **Auth:** SimpleJWT (`Authorization: Bearer <token>`)

* **Payments & Media:** Paystack API, Cloudinary (`django-cloudinary-storage`)

* **Filtering & Docs:** `django-filter`, DRF `SearchFilter` & `OrderingFilter`, `drf-spectacular`

* **Deployment:** Render, Gunicorn, WhiteNoise, GitHub Actions CI

---

## Project Structure

```text
prodev-ecommerce-backend/
├── apps/
│   ├── catalog/          # Categories, products, reviews, hero slides, promos, seeder & tests
│   ├── orders/           # Orders, shipping zones, payment channels, Paystack & tests
│   └── users/            # Custom UUID User model, JWT auth & profile endpoints
├── config/               # Django settings, root URL routing, WSGI/ASGI entrypoints
├── build.sh              # Render build & migration script
├── manage.py
├── Procfile              # Production Gunicorn process definition
├── requirements.txt
└── README.md
```

---

## Local Setup & Installation

### 1. Clone & Create Virtual Environment
```bash
git clone [https://github.com/fazzy12/prodev.git](https://github.com/fazzy12/prodev.git)
cd prodev/prodev-ecommerce-backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Local PostgreSQL
```sql
CREATE DATABASE ecommerce_db;
CREATE USER ecommerce_user WITH PASSWORD 'strongpassword123';
ALTER DATABASE ecommerce_db OWNER TO ecommerce_user;
ALTER USER ecommerce_user CREATEDB;
```

### 3. Set Environment Variables
Create a `.env` file in `prodev-ecommerce-backend/`:
```env
SECRET_KEY=your-super-secret-django-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Local PostgreSQL
DB_NAME=ecommerce_db
DB_USER=ecommerce_user
DB_PASSWORD=strongpassword123
DB_HOST=localhost
DB_PORT=5432
DB_SSL_REQUIRE=False

# Optional: Paystack (use test keys locally)
PAYSTACK_SECRET_KEY=sk_test_your_key
PAYSTACK_PUBLIC_KEY=pk_test_your_key

# Optional: Cloudinary (for persistent image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 4. Apply Migrations, Seed Catalog & Create Admin User
```bash
python manage.py migrate
python manage.py seed_hair_catalog   # Optional: populate sample hair catalog
python manage.py createsuperuser
```

### 5. Run the Development Server
```bash
python manage.py runserver
```
The API will be available at `http://127.0.0.1:8000/` and Swagger UI at `http://127.0.0.1:8000/api/docs/`.

---

## Production / Online Usage (Render + Supabase)

1. **Database (`DATABASE_URL`):** Use the **Supabase Session Pooler URI** (port `5432`, username format `postgres.<PROJECT_REF>`). If your password contains special characters (`#`, `@`, `$`, etc.), URL-encode them (e.g., `#` → `%23`, `$` → `%24`).
2. **SSL Configuration:** In `config/settings.py`, `ssl_require=config('DB_SSL_REQUIRE', default=not DEBUG, cast=bool)`.
   * On **Render** (`DEBUG=False`), SSL is enforced automatically for Supabase.
   * In **GitHub Actions CI** (`DEBUG=False` with local Postgres 16 container), set `DB_SSL_REQUIRE: "False"`.
3. **Run Migrations & Create Owner on Supabase:**
   ```bash
   DATABASE_URL="postgresql://postgres.<PROJECT_REF>:<ENCODED_PASSWORD>@aws-0-<REGION>[.pooler.supabase.com:5432/postgres?sslmode=require](https://.pooler.supabase.com:5432/postgres?sslmode=require)" python manage.py migrate

   DATABASE_URL="postgresql://postgres.<PROJECT_REF>:<ENCODED_PASSWORD>@aws-0-<REGION>[.pooler.supabase.com:5432/postgres?sslmode=require](https://.pooler.supabase.com:5432/postgres?sslmode=require)" python manage.py createsuperuser
   ```
4. **Testing Protected Endpoints in Swagger UI:**
   * Open [https://prodev-ecommerce-backend.onrender.com/api/docs/](https://prodev-ecommerce-backend.onrender.com/api/docs/).
   * Execute `POST /api/auth/login/` with your email and password, then copy the returned `access` token.
   * Click **Authorize**, paste the token into `BearerAuth`, and click **Authorize**[cite: 2].

---

## Running Automated Tests

```bash
python manage.py check
python manage.py test --noinput
```

---

## API Endpoints Reference

### Authentication (`/api/auth/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Public | Register a new customer account |
| `POST` | `/api/auth/login/` | Public | Obtain JWT `access` and `refresh` tokens |
| `POST` | `/api/auth/token/refresh/` | Public | Refresh an expired access token |
| `GET` | `/api/auth/me/` | Authenticated | Retrieve current user profile |
| `PATCH` | `/api/auth/me/` | Authenticated | Update current user profile |

### Catalog & CMS (`/api/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/api/categories/` | Public / Staff | List or create categories |
| `GET` / `PATCH` / `DELETE` | `/api/categories/{slug}/` | Public / Staff | Retrieve, update, or delete a category |
| `GET` / `POST` | `/api/products/` | Public / Staff | List (filtered/paginated) or create products |
| `GET` / `PATCH` / `DELETE` | `/api/products/{slug}/` | Public / Staff | Retrieve, update, or delete a product |
| `GET` | `/api/catalog/promos/` | Public | Active navbar promo ticker slides |
| `GET` | `/api/catalog/hero-slides/` | Public | Active homepage hero banner slides |

#### Supported Product Query Parameters
* `?category=raw-hair-bundles` — Filter by category slug
* `?min_price=20000&max_price=500000` — Filter by price range
* `?in_stock=true` — Filter by stock availability
* `?search=lace` — Search by name or description
* `?ordering=price` / `?ordering=-price` / `?ordering=-created_at` — Sort results
* `?page=2` — Pagination

### Orders & Shipping (`/api/`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/orders/my-orders/` | Authenticated | List orders for the signed-in customer's email |
| `GET` / `POST` | `/api/orders/` | Staff / Public | List all orders (staff) or create an order (public) |
| `GET` / `POST` | `/api/shipping-zones/` | Public / Owner | List or manage weight-based shipping zones |
| `GET` / `POST` | `/api/payment-channels/` | Public / Owner | List or manage bank transfer/remittance channels |