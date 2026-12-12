# AJAY DRUG SHOP

A full-stack pharmacy management system with an admin dashboard and customer-facing e-commerce application.

## 📋 Overview

AJAY DRUG SHOP is a complete pharmacy management solution consisting of:
- **Admin Dashboard** - Manage products, categories, inventory, sales, orders, customers, and business settings
- **Customer App** - Online pharmacy shop with product catalog, cart, checkout, and order tracking
- **Backend API** - RESTful API with authentication, inventory management, and order processing

## ✨ Features

### Admin Dashboard
- **Dashboard** - Real-time stats for sales, orders, low stock, and expiring medicines
- **Products** - Add, edit, view, and manage medicines with batch tracking
- **Categories** - Organize products into categories with images and descriptions
- **Inventory** - Batch-based inventory management with FEFO (First Expired, First Out) logic
- **Batch Management** - Track batches, quantities, expiry dates, and suppliers
- **Sales & Billing** - Create sales with product search, cart, and invoice generation
- **Orders** - View and manage customer orders with status tracking
- **Returns** - Process product returns with reason tracking
- **Customers** - Manage customer accounts and details
- **Staff** - Manage admin and staff users with role-based access
- **Prescription Verification** - Verify prescription uploads for order fulfillment
- **Notifications** - Low stock, expiry, and prescription alerts
- **Reports** - Sales, inventory, and financial reports
- **Settings** - Shop settings, platform configuration, theme (dark/light), and alert toggles
- **Website Management** - Manage website content and announcements

### Customer App
- **Home** - Featured products, categories, and promotions
- **Shop** - Browse and search products with category filters
- **Product Details** - View product information, composition, and pricing
- **Cart** - Add to cart, quantity management, and price calculation
- **Checkout** - Address selection, payment options, and prescription upload
- **Order Tracking** - Track order status and view order history
- **My Account** - Profile management, address book, and password change
- **Authentication** - Sign up, login, and password recovery

### Backend API
- **Authentication** - JWT-based auth with role-based access (admin, staff, customer)
- **Products** - CRUD operations with batch and stock management
- **Categories** - Category management with ordering and status
- **Inventory** - Batch tracking, stock movements, and FEFO logic
- **Orders** - Order creation, status updates, and fulfillment
- **Sales** - Sales recording with product and customer details
- **Returns** - Return processing with refund tracking
- **Prescriptions** - Prescription upload and verification workflow
- **Notifications** - Alert system for low stock, expiry, and prescriptions
- **Settings** - Shop, platform, and website configuration
- **Uploads** - Image and file upload handling

## 🛠 Tech Stack

### Admin App
- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS, Lucide React icons
- **State**: React Context API
- **HTTP**: Axios
- **3D**: React Three Fiber (medical scene visualization)
- **Animations**: Framer Motion
- **Notifications**: React Hot Toast

### Customer App
- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS, Lucide React icons
- **State**: React Context API
- **HTTP**: Axios
- **3D**: React Three Fiber (hero scene)
- **Animations**: Framer Motion

### Backend App
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (MongoDB Atlas)
- **Authentication**: JWT (JSON Web Tokens), bcryptjs
- **File Upload**: Multer
- **Validation**: Mongoose schemas

## 📁 Project Structure

```
AJAYDRUGSHOP/
├── ajay-admin-app/          # Admin dashboard
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React contexts (Auth, Shop, Inventory, etc.)
│   │   ├── hooks/           # Custom hooks
│   │   ├── layouts/         # Layout components
│   │   ├── pages/           # Page components
│   │   ├── routes/          # Route definitions
│   │   ├── services/        # API services
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── ajay-customer-app/       # Customer-facing app
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React contexts (Auth, Cart, Catalog, etc.)
│   │   ├── hooks/           # Custom hooks
│   │   ├── layouts/         # Layout components
│   │   ├── pages/           # Page components
│   │   ├── routes/          # Route definitions
│   │   ├── services/        # API services
│   │   └── utils/           # Utility functions
│   ├── public/              # Static assets
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── ajay-backend-app/        # Backend API
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── middleware/      # Auth, error, upload middleware
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   └── utils/           # Helper functions
│   ├── uploads/             # Uploaded files directory
│   ├── server.js            # Entry point
│   ├── package.json
│   └── .env.example         # Environment variables template
│
└── README.md                # This file
```

## 🚀 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas account)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/dheerajgaurgithub/AJAYDRUGSHOP.git
cd AJAYDRUGSHOP
```

### 2. Backend Setup

```bash
cd ajay-backend-app
npm install
```

Create a `.env` file in the `ajay-backend-app` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/ajay_drug_shop
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:3000
```

Create admin user:
```bash
node create-admin.mjs
```
This will create an admin account with:
- Email: `ajaydrugshop@gmail.com`
- Password: `Estbin1997`

Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

### 3. Admin App Setup

```bash
cd ajay-admin-app
npm install
```

Create a `.env` file in the `ajay-admin-app` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the admin app:
```bash
npm run dev
```

The admin dashboard will be available at `http://localhost:5173`

### 4. Customer App Setup

```bash
cd ajay-customer-app
npm install
```

Create a `.env` file in the `ajay-customer-app` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the customer app:
```bash
npm run dev
```

The customer app will be available at `http://localhost:5174`

## 🔐 Default Credentials

**Admin Account:**
- Email: `ajaydrugshop@gmail.com`
- Password: `Estbin1997`

## 📊 Database Models

### User
- Email, password, role (admin/staff), name, phone, status

### Product
- Name, manufacturer, category, type, pack size, SKU, composition
- Purchase price, MRP, selling price, GST rate, discount
- Prescription required, schedule, status, visibility
- Tags, images

### Category
- Name, slug, description, image, status, order

### Batch
- Product ID, batch number, manufacturer
- MFG date, expiry date
- Purchase price, MRP, quantity, received quantity, min stock
- Supplier ID, purchase reference, status

### Order
- Customer ID, items, total amount, status
- Shipping address, payment method
- Prescription (if required)

### Sale
- Products, customer, total, payment method
- Bill number, date

### StockMovement
- Product ID, batch ID, type (in/out)
- Quantity, reference, date

### Notification
- Type, title, message, status
- Target user, created date

## 🎨 Admin Dashboard Features

### Dashboard
- Sales overview (daily, weekly, monthly)
- Order statistics
- Low stock alerts
- Expiring medicines alerts
- Revenue charts

### Products
- Add new medicines with batch details
- Edit existing products
- View product inventory
- Product search and filter

### Categories
- Create and manage product categories
- Upload category images
- Set display order

### Inventory
- View all batches with expiry dates
- FEFO-based stock allocation
- Stock movement history
- Low stock reports

### Batch Management
- Add new batches
- Update batch quantities
- Track expiry dates

### Sales & Billing
- Product search (all categories)
- Add products to cart
- Apply discounts
- Generate invoice
- Customer selection

### Orders
- View all customer orders
- Update order status
- View order details

### Returns
- Process product returns
- Track return reasons
- Refund status

### Customers
- View customer list
- Customer details
- Order history

### Staff
- Add/remove staff members
- Manage staff permissions

### Settings
- Shop settings (name, address, phone, GST)
- Platform settings (theme, alerts)
- Email/SMS preferences
- Website content

## 🛒 Customer App Features

### Home
- Featured products carousel
- Category grid
- Promotional banners

### Shop
- Product listing with filters
- Category filtering
- Search by name, brand, composition
- Price sorting

### Product Details
- Product information
- Composition and manufacturer
- Pack size and pricing
- Prescription indicator
- Add to cart

### Cart
- View cart items
- Quantity adjustment
- Price calculation
- Remove items

### Checkout
- Address selection
- Payment method
- Prescription upload (if required)
- Order confirmation

### Order Tracking
- View order status
- Order details
- Delivery tracking

### My Account
- Profile management
- Address book
- Change password
- Order history

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/login` - Customer login
- `POST /api/auth/register` - Customer registration
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password

### Products
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Inventory
- `GET /api/inventory/batches` - List batches
- `GET /api/inventory/low-stock` - Low stock report
- `GET /api/inventory/expiring` - Expiring products report
- `POST /api/inventory/stock-movement` - Record stock movement

### Orders
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status

### Sales
- `GET /api/sales` - List sales
- `POST /api/sales` - Create sale

### Returns
- `GET /api/returns` - List returns
- `POST /api/returns` - Create return

### Notifications
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings (admin only)

## 🌐 Deployment

### Backend Deployment
1. Deploy backend to a hosting service (Render, Railway, AWS, etc.)
2. Set environment variables in the hosting platform
3. Update MongoDB URI to production database
4. Generate a secure JWT_SECRET

### Frontend Deployment
1. Build the admin app: `cd ajay-admin-app && npm run build`
2. Deploy the `dist` folder to Vercel, Netlify, or any static hosting
3. Update `VITE_API_URL` to production backend URL
4. Repeat for customer app

## 📝 Demo Data

The system comes with demo catalog data:
- **4 Categories**: Pain Relief, Cold & Cough Care, Personal Care & Hygiene, Baby & Mother Care
- **80+ Products** with SKUs, batches, and stock quantities
- **Batches** with expiry dates and minimum stock levels

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is proprietary software. All rights reserved.

## 👨‍💻 Support

For support, contact:
- Email: ajaydrugshop@gmail.com
- GitHub Issues: https://github.com/dheerajgaurgithub/AJAYDRUGSHOP/issues

---

**Built with ❤️ for AJAY DRUG SHOP**
