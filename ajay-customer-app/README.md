# AJAY DRUG SHOP — Customer Application

A premium, fully responsive, futuristic 3D animated online pharmacy **customer** web app built with React, Vite, Tailwind CSS, Three.js (React Three Fiber) and more.

> **Demo only** — authentication, orders, payments and prescription verification are simulated with LocalStorage. No backend is connected. An admin app and MERN backend will be developed separately.

## Tech Stack

- React 19 + Vite
- Tailwind CSS v4
- React Router DOM v7
- Three.js / React Three Fiber / drei / postprocessing
- Framer Motion, GSAP
- Lucide React icons
- Axios (API client prepared in `src/services/`)
- React Hook Form + Zod (validation utilities available)
- React Hot Toast
- Context API + LocalStorage persistence

## Getting Started

```bash
cd ajay-customer-app
npm install
npm run dev
```

Open http://localhost:5173

Other scripts:

```bash
npm run build    # production build
npm run lint     # eslint
npm run preview  # preview production build
```

## Features

- Interactive 3D hero scene (rotating capsules, floating medical objects, particles, mouse parallax) with reduced-motion fallback
- Product catalogue with search, category/price/availability filters, sorting and pagination
- Product details with quantity selector, Rx indicators and related products
- Demo auth (signup/login/logout, profile, change password) — LocalStorage
- Persistent shopping cart with stock limits
- Multi-section checkout: customer details, delivery address, saved addresses, order summary, demo payment methods (COD/UPI/Online), prescription upload
- Order history, order details, visual tracking timeline, prescription records
- Address management, order cancellation
- About, Contact, Privacy/Terms/Prescription/Refund policies, 404 page
- Fully protected `/account/*` routes

## Project Structure

```
src/
├── components/   common UI, navbar, footer, products, account, 3d
├── context/      AuthContext, CartContext, OrderContext
├── data/         products, categories, testimonials
├── hooks/        useReducedMotion
├── layouts/      CustomerLayout
├── pages/        all routes
├── routes/       AppRoutes.jsx
├── services/     future backend API stubs (auth, products, orders, ...)
└── utils/        helpers.js
```

## Future Backend

`src/services/index.js` contains ready-to-use service modules. Set `VITE_API_URL` in a `.env` file and swap the LocalStorage logic in the contexts for these API calls when the MERN backend is ready.

## Routes

`/` `/shop` `/categories` `/product/:id` `/login` `/signup` `/forgot-password` `/cart` `/checkout` `/order-success/:orderId` `/account/*` `/about` `/contact` `/privacy-policy` `/terms` `/prescription-policy`
