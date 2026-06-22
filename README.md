# Shiro Meda Connect

Mobile-first multi-vendor marketplace for Shiro Meda traditional Ethiopian clothing — built for local shoppers and the diaspora to browse, negotiate, and order authentic Habesha Kemis and related garments.

## Stack

| Layer | Technology |
|-------|------------|
| Backend | Django 5, Django REST Framework, JWT (SimpleJWT) |
| Database | SQLite (default) or PostgreSQL |
| Mobile | React Native (Expo), Redux Toolkit, React Navigation |
| Auth tokens | SecureStore (iOS/Android) / AsyncStorage (web) |

## Project Structure

```
ecom/
├── backend/
│   ├── apps/
│   │   ├── accounts/      # Users, roles, addresses, seller profiles
│   │   ├── products/      # Catalog, categories, images
│   │   ├── negotiations/  # Offer / counter-offer threads
│   │   ├── cart/          # Shopping cart
│   │   ├── orders/        # Orders, fees, status tracking
│   │   └── preorders/     # Custom garment requests
│   ├── config/            # Django settings & URLs
│   ├── requirements.txt
│   └── manage.py
├── mobile/
│   ├── src/
│   │   ├── api/           # Axios client & API services
│   │   ├── components/    # Reusable UI
│   │   ├── navigation/    # Tab + stack navigators
│   │   ├── screens/       # App screens
│   │   ├── store/         # Redux slices
│   │   ├── theme/         # Colors & spacing
│   │   └── utils/         # Token & cart storage
│   └── App.tsx
└── README.md
```

---

## Prerequisites

Before you start, install:

- **Python 3.11+** — [python.org](https://www.python.org/downloads/)
- **Node.js 18+** and **npm** — [nodejs.org](https://nodejs.org/)
- **Git** (optional)
- **Expo Go** on your phone (optional) — [expo.dev/go](https://expo.dev/go)
- **PostgreSQL** (optional; SQLite works out of the box)

Verify installations:

```powershell
python --version
node --version
npm --version
```

---

## Part 1 — Backend Setup & Run

### 1.1 First-time setup

Open a terminal in the project root and run:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy environment file (optional — SQLite is used if `DB_NAME` is empty):

```powershell
copy .env.example .env
```

Apply migrations and load demo data:

```powershell
python manage.py migrate
python manage.py seed_demo
```

### 1.2 Start the API server

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py runserver 0.0.0.0:8000
```

Keep this terminal open. The API will be available at:

| Service | URL |
|---------|-----|
| API root | `http://127.0.0.1:8000/api/` |
| Django Admin | `http://127.0.0.1:8000/admin/` |
| Products (public) | `http://127.0.0.1:8000/api/products/` |

**Quick API check** (in a new terminal):

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/products/" -Method GET
```

You should get a JSON list of products.

### 1.3 PostgreSQL (optional)

If you prefer PostgreSQL over SQLite, create a database and set in `backend/.env`:

```env
DB_NAME=shiromeda
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5432
```

Then run `python manage.py migrate` and `python manage.py seed_demo` again.

### 1.4 Demo accounts

| Role | Username | Password | Purpose |
|------|----------|----------|---------|
| **Buyer** | `buyer_sara` | `buyer123` | Browse, cart, checkout, negotiate |
| **Buyer** | `buyer_daniel` | `buyer123` | Second buyer (has sample order) |
| **Seller** | `alem_tailors` | `seller123` | List products, respond to offers |
| **Seller** | `hanna_fashion` | `seller123` | Second verified seller |
| **Seller** | `yohannes_weaving` | `seller123` | Unverified seller |
| **Admin** | `admin` | `admin123` | Django admin panel |

---

## Part 2 — Mobile App Setup & Run

### 2.1 First-time setup

Open a **second** terminal:

```powershell
cd mobile
npm install
copy .env.example .env
```

### 2.2 Configure API URL

Edit `mobile/.env` based on how you will test:

| How you test | `EXPO_PUBLIC_API_URL` value |
|--------------|----------------------------|
| **Web browser** on same PC | `http://127.0.0.1:8000/api` |
| **Android emulator** | `http://10.0.2.2:8000/api` |
| **Expo Go on phone** (same Wi‑Fi) | `http://<YOUR_LAN_IP>:8000/api` |

Find your LAN IP on Windows:

```powershell
ipconfig
```

Look for **IPv4 Address** under your Wi‑Fi adapter (e.g. `192.168.8.229`).

### 2.3 Start Expo

```powershell
cd mobile
npm start
```

Expo Dev Tools will open. Use these shortcuts:

| Key | Action |
|-----|--------|
| `w` | Open in **web browser** |
| `a` | Open on **Android emulator** |
| `i` | Open on **iOS simulator** (Mac only) |
| Scan QR | Open in **Expo Go** on your phone |

**Web URL:** `http://localhost:8081`

> **Important:** The backend must be running before you use the app. If login fails, confirm Django is on port 8000 and `.env` points to the correct API URL.

---

## Part 3 — Feature Testing Guide

Use this walkthrough to verify every MVP feature. Test **buyer** and **seller** flows in separate sessions (log out between roles).

### 3.1 Authentication (Buyer / Seller / Admin)

**Test registration**

1. Open the app → tap **Create Account**
2. Fill in username, email, password, name, phone
3. Choose **Buyer** or **Seller** (sellers must enter shop name)
4. Submit → you should be prompted to sign in

**Test login**

1. Enter credentials (e.g. `buyer_sara` / `buyer123`)
2. You should land on the **Discover** (Home) tab
3. **Account** tab shows your name, role, and role-specific actions

**Test logout**

1. Go to **Account** → **Sign Out**
2. You should return to the login screen

**Test session restore**

1. Log in, close the app (or refresh web)
2. Reopen — you should stay logged in (token persisted)

---

### 3.2 Product Catalog

**Home / Discover**

1. Log in as `buyer_sara`
2. **Home** tab shows **featured** products (seed data includes ~6 featured items)
3. Tap a product card → opens **Product Detail**

**Catalog & Search**

1. Go to **Catalog** tab
2. Browse the full grid of 12 demo products
3. Use the search bar — try `kemis`, `wedding`, or `cotton`
4. Products show price, seller name, and **Verified** badge where applicable
5. **Make Offer** badge appears on negotiable items

**Product Detail**

1. Open any product (e.g. *Classic White Habesha Kemis*)
2. Verify: title, price, fabric, sizes, description, seller info
3. Refund policy text is shown at the bottom
4. Buttons depend on product type:
   - Standard item → **Add to Cart**, **Buy Now**
   - Negotiable → **Negotiate Price**
   - Pre-order only → **Request Pre-order**

---

### 3.3 Price Negotiation

Negotiation mirrors Shiro Meda market bargaining. Use **two accounts** (buyer + seller) — easiest with web + phone, or two browser windows (incognito for second user).

**Buyer: submit an offer**

1. Log in as `buyer_sara`
2. Open *Classic White Habesha Kemis* (negotiable, ~4500 ETB)
3. Tap **Negotiate Price**
4. Enter offer amount (e.g. `4000`) and optional message
5. Tap **Submit Offer**
6. Offer appears in the chat-style thread

**Seller: respond to offer**

1. Log out → log in as `alem_tailors` (seller)
2. **Account** → **Incoming Offers** (or **Orders** tab link)
3. Open the negotiation thread
4. Choose one action:
   - **Accept** — agreed price is saved and item is added to buyer's cart
   - **Counter** — enter new amount (e.g. `4200`)
   - **Reject** — closes negotiation

**Buyer: after accept**

1. Log back in as `buyer_sara`
2. Open **Cart** — item should show **Negotiated price applied**
3. Unit price reflects the agreed amount, not list price

> Demo seed already includes a sample counter-offer thread between `buyer_sara` and `alem_tailors` on the Classic White Kemis.

---

### 3.4 Cart & Checkout

**Add to cart**

1. As buyer, open any non–pre-order product
2. Tap **Add to Cart** → confirmation alert
3. **Cart** tab shows line items, quantity controls (`+` / `-`), and subtotal

**Update quantities**

1. In **Cart**, use `+` and `-` buttons
2. Setting quantity to `0` removes the item

**Checkout & fee breakdown**

1. With items in cart, tap **Proceed to Checkout**
2. Select a delivery address (demo buyer has a default Addis Ababa address)
3. Review fee breakdown:
   - **Items subtotal**
   - **Commission** (8% of subtotal)
   - **Delivery fee** (150 ETB flat)
   - **Total**
4. Tap **Place Order**
5. You are redirected to **Order Tracking**

**Payment note:** MVP uses pay-on-delivery (no Chapa integration yet). Payment status stays `pending`.

---

### 3.5 Order Tracking

**Buyer: view orders**

1. Go to **Orders** tab
2. See list of your orders with status and total
3. Tap an order → **Order Tracking** screen
4. Timeline shows: Placed → Confirmed → Shipped → Delivered

**Seller: fulfill orders**

1. Log in as seller (`alem_tailors`)
2. **Orders** tab shows orders containing your products
3. Open an order → tap **Mark as confirmed** / **shipped** / **delivered**
4. Status timeline updates after each step

> Demo seed includes an order for `buyer_daniel` already in **Confirmed** status.

---

### 3.6 Pre-orders (Custom Garments)

**From a pre-order product**

1. As buyer, open *Wedding Habesha Kemis* or *Custom Bridal Kemis* (pre-order only)
2. Tap **Request Pre-order**
3. Fill title, description, fabric preference, size
4. Submit → seller receives the request

**General pre-order**

1. **Account** → **Request Custom Pre-order**
2. Fill the form and submit

**View pre-orders**

- Buyers see their requests under preorder API (via Account flow)
- Sellers can view requests assigned to them

> Demo seed includes a pending pre-order from `buyer_sara` for a custom wedding kemis.

---

### 3.7 Seller Features

Log in as `alem_tailors` / `seller123`.

| Feature | How to test |
|---------|-------------|
| **My Listings** | Account → My Listings — shows products you own |
| **Add Product** | Account → Add Product — fill title, price, fabric, toggles for negotiable / pre-order |
| **Incoming Offers** | Account → Incoming Offers — list of negotiation threads |
| **Order fulfillment** | Orders tab → open order → advance status |

**Create a new listing**

1. Account → **Add Product**
2. Enter title, description, price, stock, fabric
3. Toggle **Negotiable** and/or **Pre-order only**
4. Tap **List Product**
5. Verify it appears in **My Listings** and **Catalog**

---

### 3.8 Admin Panel (Django)

1. Open `http://127.0.0.1:8000/admin/`
2. Log in: `admin` / `admin123`
3. You can manage:
   - **Users** — verify sellers (`is_verified_seller`)
   - **Products** — edit catalog, featured flag
   - **Orders** — view all orders and status history
   - **Negotiations** — inspect offer threads
   - **Preorders** — manage custom requests

---

## Part 4 — API Reference (Quick)

All authenticated endpoints require header: `Authorization: Bearer <access_token>`

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register/` | Public | Register buyer or seller |
| POST | `/api/auth/login/` | Public | Login → JWT tokens + user |
| POST | `/api/auth/refresh/` | Public | Refresh access token |
| GET | `/api/auth/profile/` | Auth | Current user profile |
| GET | `/api/products/` | Public | List/search products |
| GET | `/api/products/{id}/` | Public | Product detail |
| POST | `/api/products/` | Seller | Create listing |
| GET/POST | `/api/cart/` | Buyer | View/update cart |
| POST | `/api/orders/` | Buyer | Place order from cart |
| GET | `/api/orders/{id}/` | Buyer/Seller | Order detail + timeline |
| PATCH | `/api/orders/{id}/status/` | Seller | Advance order status |
| GET/POST | `/api/negotiations/` | Buyer | List/create offers |
| PATCH | `/api/negotiations/{id}/respond/` | Seller | Accept/counter/reject |
| GET/POST | `/api/preorders/` | Buyer | List/create pre-orders |

---

## Part 5 — Troubleshooting

### Login fails / network error

- Confirm Django is running: `python manage.py runserver 0.0.0.0:8000`
- Check `mobile/.env` API URL matches your test environment (see table in §2.2)
- On phone: PC and phone must be on the **same Wi‑Fi**; use LAN IP, not `localhost`

### `ExpoSecureStore ... is not a function` (web)

Fixed in this project — tokens use AsyncStorage on web. If you still see this, pull latest code and restart Expo (`Ctrl+C` → `npm start`).

### Port 8081 already in use

Another Expo/Metro process is running. Either use that session, or free the port:

```powershell
netstat -ano | findstr ":8081"
Stop-Process -Id <PID> -Force
```

Then run `npm start` again.

### Port 8000 already in use

```powershell
netstat -ano | findstr ":8000"
Stop-Process -Id <PID> -Force
```

Or run Django on another port: `python manage.py runserver 0.0.0.0:8001` and update `mobile/.env` accordingly.

### Empty catalog after setup

Re-run seed data:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py seed_demo
```

### CORS errors in browser

Ensure `DEBUG=True` in `backend/.env` (allows all origins in development). Restart Django after changing `.env`.

### Cart empty after negotiation accept

- Seller must tap **Accept** (not just counter)
- Buyer should refresh **Cart** tab — negotiated price syncs on accept

---

## Part 6 — Running Both Services (Daily Workflow)

Use **two terminals**:

**Terminal 1 — Backend**

```powershell
cd c:\Users\HP\Desktop\ecom\backend
.\venv\Scripts\Activate.ps1
python manage.py runserver 0.0.0.0:8000
```

**Terminal 2 — Mobile**

```powershell
cd c:\Users\HP\Desktop\ecom\mobile
npm start
```

Then press `w` for web, or scan QR for Expo Go.

---

## Deferred (Phase 2)

- Chapa payment integration
- AI customer support assistant (`/api/assistant/query/`)
- Push notifications (Expo Notifications / FCM)
- Cloudinary image CDN
- International diaspora shipping

---

## License & Course Context

Built as the **Shiro Meda Connect** e-commerce project for Shiro Meda Market, Addis Ababa — digitizing traditional clothing sales for local and diaspora customers.
