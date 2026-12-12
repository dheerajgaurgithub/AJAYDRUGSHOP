import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AdminLayout from '../layouts/AdminLayout'
import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import Products from '../pages/Products'
import AddMedicine from '../pages/AddMedicine'
import ProductDetails from '../pages/ProductDetails'
import EditMedicine from '../pages/EditMedicine'
import Categories from '../pages/Categories'
import Orders from '../pages/Orders'
import OrderDetails from '../pages/OrderDetails'
import PrescriptionVerification from '../pages/PrescriptionVerification'
import Sales from '../pages/Sales'
import Billing from '../pages/Billing'
import Inventory from '../pages/Inventory'
import BatchManagement from '../pages/BatchManagement'
import LowStock from '../pages/LowStock'
import ExpiringMedicines from '../pages/ExpiringMedicines'
import Customers from '../pages/Customers'
import CustomerDetails from '../pages/CustomerDetails'
import Returns from '../pages/Returns'
import Reports from '../pages/Reports'
import WebsiteManagement from '../pages/WebsiteManagement'
import Notifications from '../pages/Notifications'
import Staff from '../pages/Staff'
import Settings from '../pages/Settings'
import NotFound from '../pages/NotFound'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/add" element={<AddMedicine />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/products/:id/edit" element={<EditMedicine />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="/prescriptions" element={<PrescriptionVerification />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/inventory/batches" element={<BatchManagement />} />
        <Route path="/inventory/low-stock" element={<LowStock />} />
        <Route path="/inventory/expiring" element={<ExpiringMedicines />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerDetails />} />
        <Route path="/returns" element={<Returns />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/website-management" element={<WebsiteManagement />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
