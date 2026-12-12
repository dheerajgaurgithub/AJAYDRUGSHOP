# AJAY DRUG SHOP — Admin Application

Premium frontend-only pharmacy administration dashboard built with React, Vite, Tailwind CSS, Three.js / React Three Fiber, Framer Motion, Recharts, React Router and LocalStorage persistence.

## Demo login

- Email: `admin@ajaydrugshop.com`
- Password: `Admin@123`

These are temporary frontend demo credentials only. Production authentication must be implemented in the backend with password hashing, secure sessions/tokens, server-side roles and access controls.

## Commands

```powershell
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

The Vite dev server usually starts at `http://localhost:5173`.

## What is included

- Protected admin routes with demo auth, logout and remember-me session.
- Responsive glassmorphism admin layout with collapsible sidebar, mobile drawer, topbar search, notifications and profile menu.
- Dashboard with live calculated statistics, Recharts analytics, alerts, recent orders/sales/customers and quick actions.
- Product/medicine CRUD, categories, batch-wise inventory, FEFO stock picking, low-stock and expiry workflows.
- Orders, prescription verification, POS billing, invoice preview/print, sales history.
- Customers, suppliers, purchases, returns/refunds, reports with filters and CSV export.
- Website content management, notifications, staff roles UI and settings.
- Centralized `ShopContext` state persisted to LocalStorage.
- API service stubs under `src/services/api.js` prepared for future MERN backend integration.

## Important notes

- This project is frontend-only. It does not include Express, MongoDB or backend APIs.
- LocalStorage is demo persistence only. It is not shared with the customer app; shared live data requires the future backend.
- Prescription verification, payments, GST and profit figures are demo workflows/estimates and must be validated by qualified staff and backend rules before production use.
