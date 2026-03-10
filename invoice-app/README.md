# InvoX — MERN Stack Invoice Module

A full-stack Invoice Management System built with MongoDB, Express, React, and Node.js.

## ✨ Features

- 📄 Create invoices with multiple line items (product, qty, price, discount, tax)
- ✅ Invoice auto-set to **Completed** on submit
- 📱 Auto-send invoice via **SMS or WhatsApp** (Twilio) after creation
- 🔄 Resend notification at any time
- 📦 Products CRUD (name, price, tax, unit, category)
- 👥 Customers CRUD (name, phone, email, company)
- 📊 Dashboard with revenue stats
- 🔐 JWT authentication (login/register)
- 🔍 Search + filter + pagination

---

## 📁 Project Structure

```
invoice-app/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Login, register, profile
│   │   ├── invoiceController.js   # Invoice CRUD + notification
│   │   ├── productController.js   # Product CRUD
│   │   └── customerController.js  # Customer CRUD
│   ├── middleware/
│   │   └── authMiddleware.js      # JWT protect + adminOnly
│   ├── models/
│   │   ├── Invoice.js             # Invoice schema (auto-compute totals)
│   │   ├── Product.js             # Product schema
│   │   ├── Customer.js            # Customer schema
│   │   └── User.js                # User schema (bcrypt)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── invoiceRoutes.js
│   │   ├── productRoutes.js
│   │   └── customerRoutes.js
│   ├── utils/
│   │   └── notificationService.js # SMS + WhatsApp via Twilio
│   ├── server.js                  # Express entry point
│   ├── .env.example               # Environment variables template
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Layout/
        │   │   └── Layout.js      # Sidebar + Outlet
        │   └── common/
        │       └── StatusBadge.js
        ├── hooks/
        │   └── useAuth.js         # Auth context + localStorage
        ├── pages/
        │   ├── LoginPage.js
        │   ├── DashboardPage.js
        │   ├── InvoiceListPage.js
        │   ├── CreateInvoicePage.js  ← Core feature
        │   ├── InvoiceDetailPage.js
        │   ├── ProductsPage.js
        │   └── CustomersPage.js
        ├── services/
        │   └── api.js             # Axios API client
        ├── styles/
        │   └── global.css         # Full design system
        ├── App.js                 # Routes
        └── index.js
```

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone <your-repo>
cd invoice-app

# Install backend
cd backend && npm install

# Install frontend
cd ../frontend && npm install
```

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

**Required `.env` values:**

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Any long random string |
| `TWILIO_ACCOUNT_SID` | From Twilio Console |
| `TWILIO_AUTH_TOKEN` | From Twilio Console |
| `TWILIO_PHONE_NUMBER` | Your Twilio phone (E.164) |
| `TWILIO_WHATSAPP_NUMBER` | Twilio WhatsApp sandbox number |
| `NOTIFICATION_METHOD` | `sms` \| `whatsapp` \| `both` |

### 3. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm start
```

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile (auth) |

### Invoices
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/invoices` | List (search, status, page, limit) |
| GET | `/api/invoices/stats` | Dashboard stats |
| GET | `/api/invoices/:id` | Get one |
| POST | `/api/invoices` | **Create** → Completed + sends notification |
| PUT | `/api/invoices/:id` | Update (non-completed only) |
| DELETE | `/api/invoices/:id` | Delete |
| POST | `/api/invoices/:id/resend` | Resend notification |

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List |
| POST | `/api/products` | Create |
| PUT | `/api/products/:id` | Update |
| DELETE | `/api/products/:id` | Delete |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/customers` | List |
| POST | `/api/customers` | Create |
| PUT | `/api/customers/:id` | Update |
| DELETE | `/api/customers/:id` | Soft delete |

---

## 📱 Invoice Notification Message Format

```
🧾 INVOICE RECEIPT
━━━━━━━━━━━━━━━━━━━━
Invoice No : INV-1701234567-A1B2C3
Date       : 29/11/2024
Status     : ✅ Completed
━━━━━━━━━━━━━━━━━━━━
Dear John Doe,

📦 ITEMS
  1. Product A x2 @ ₹500.00 = ₹1000.00
  2. Product B x1 @ ₹250.00 = ₹250.00

━━━━━━━━━━━━━━━━━━━━
Sub Total  : ₹1250.00
Discount   : -₹0.00
Tax        : +₹62.50
━━━━━━━━━━━━━━━━━━━━
💰 TOTAL   : ₹1312.50
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| SMS/WhatsApp | Twilio |
| Styling | Custom CSS design system |
