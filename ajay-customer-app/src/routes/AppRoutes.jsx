import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import CustomerLayout from '../layouts/CustomerLayout'
import AccountLayout from '../components/account/AccountLayout'

const Home = lazy(() => import('../pages/Home'))
const Shop = lazy(() => import('../pages/Shop'))
const Categories = lazy(() => import('../pages/Categories'))
const ProductDetails = lazy(() => import('../pages/ProductDetails'))
const Login = lazy(() => import('../pages/Login'))
const Signup = lazy(() => import('../pages/Signup'))
const ForgotPassword = lazy(() => import('../pages/ForgotPassword'))
const Cart = lazy(() => import('../pages/Cart'))
const Checkout = lazy(() => import('../pages/Checkout'))
const OrderSuccess = lazy(() => import('../pages/OrderSuccess'))
const MyAccount = lazy(() => import('../pages/MyAccount'))
const Profile = lazy(() => import('../pages/Profile'))
const Addresses = lazy(() => import('../pages/Addresses'))
const MyOrders = lazy(() => import('../pages/MyOrders'))
const OrderDetails = lazy(() => import('../pages/OrderDetails'))
const OrderTracking = lazy(() => import('../pages/OrderTracking'))
const PrescriptionRecords = lazy(() => import('../pages/PrescriptionRecords'))
const ChangePassword = lazy(() => import('../pages/ChangePassword'))
const About = lazy(() => import('../pages/About'))
const Contact = lazy(() => import('../pages/Contact'))
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'))
const Terms = lazy(() => import('../pages/Terms'))
const PrescriptionPolicy = lazy(() => import('../pages/PrescriptionPolicy'))
const NotFound = lazy(() => import('../pages/NotFound'))

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
    </div>
  )
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  return children
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/cart" element={<RequireAuth><Cart /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/order-success/:orderId" element={<RequireAuth><OrderSuccess /></RequireAuth>} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/prescription-policy" element={<PrescriptionPolicy />} />

          <Route
            path="/account"
            element={
              <RequireAuth>
                <AccountLayout />
              </RequireAuth>
            }
          >
            <Route index element={<MyAccount />} />
            <Route path="profile" element={<Profile />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="orders/:orderId" element={<OrderDetails />} />
            <Route path="orders/:orderId/track" element={<OrderTracking />} />
            <Route path="prescriptions" element={<PrescriptionRecords />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
