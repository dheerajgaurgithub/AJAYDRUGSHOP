# AJAY DRUG SHOP — Backend

Shared MERN backend for `ajay-admin-app` and `ajay-customer-app`.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication (bcrypt password hashing)
- Multer uploads for prescription documents

## Setup

```powershell
cd ajay-backend-app
copy .env.example .env
npm install
npm run dev
```

The API runs at `http://localhost:5000/api` by default.

Required env:

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — long random secret
- `CORS_ORIGINS` — comma-separated frontend origins

## Bootstrap

There is **no seeded data**. Create the first admin/staff account once:

```http
POST /api/auth/admin/register
{
  "name": "Admin",
  "mobile": "9876543210",
  "email": "admin@example.com",
  "password": "Admin@12345",
  "jobRole": "owner"
}
```

This endpoint closes automatically after the first admin/staff user exists. Customers can self-register via `POST /api/auth/signup`.

## Main API groups

- Auth: `/api/auth/*` (customer + admin login/me/profile/password)
- Catalogue: `/api/products`, `/api/categories`
- Inventory: `/api/batches`, `/api/inventory` (movements, low-stock, expiring, purchases, suppliers)
- Orders: `/api/orders` (customer create/track/cancel, staff status workflow with FEFO stock deduction/restock)
- Sales: `/api/sales` (POS billing with FEFO deduction)
- Prescriptions: `/api/prescriptions` (customer upload, staff review)
- CRM: `/api/customers`, `/api/addresses`, `/api/staff`
- Content/config: `/api/website`, `/api/settings`, `/api/notifications`
- Reports: `/api/reports/sales|inventory|profit`
- Payments: `/api/payments/*` currently returns `501` until a gateway is configured

## Notes

- Customer-facing product/category endpoints only expose active/visible records and compute stock from batches.
- Order totals include item GST plus configured delivery charge from `/api/settings` (`operations.deliveryCharges`, `operations.freeDeliveryAbove`).
- Prescription uploads are stored under `uploads/` and served at `/uploads/*`.
