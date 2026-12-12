import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, FileText, ArrowRight, MapPin } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrderContext'
import { formatINR } from '../utils/helpers'

const cardClass = 'rounded-md border border-gray-200 bg-white'
const btnPrimary = 'rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2'

export default function MyAccount() {
  const { user } = useAuth()
  const { orders, addresses } = useOrders()

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: Package, to: '/account/orders' },
    { label: 'Saved Addresses', value: addresses.length, icon: MapPin, to: '/account/addresses' },
    { label: 'Prescription Records', value: orders.filter((o) => o.items.some((i) => i.prescription)).length, icon: FileText, to: '/account/prescriptions' },
  ]

  const recent = orders.slice(0, 3)

  return (
    <div className="space-y-6 text-gray-600">
      {/* Profile */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className={`${cardClass} flex flex-wrap items-center gap-4 p-5`}>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-green-700 text-xl font-bold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-gray-900">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <p className="text-sm text-gray-500">+91 {user?.mobile}</p>
          </div>
          <Link to="/account/profile" className={btnPrimary}>Edit Profile</Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <Link
                to={s.to}
                className={`${cardClass} flex h-full items-center gap-3 p-4 hover:border-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-700`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-green-50 text-green-700">
                  <Icon size={21} />
                </span>
                <div>
                  <p className="text-xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
                <ArrowRight size={16} className="ml-auto shrink-0 text-green-700" />
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Recent orders */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          <Link to="/account/orders" className="inline-flex items-center gap-1 text-sm font-medium text-green-700 hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className={`${cardClass} py-10 text-center`}>
            <Package size={28} className="mx-auto text-green-700" />
            <p className="mt-3 text-sm text-gray-500">No orders yet.</p>
            <Link to="/shop" className={`${btnPrimary} mt-4 inline-block`}>Start Shopping</Link>
          </div>
        ) : (
          <div className={`${cardClass} divide-y divide-gray-200 overflow-hidden`}>
            {recent.map((o) => (
              <Link key={o.id} to={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-green-50">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">{o.id}</p>
                  <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {o.items.length} item(s)</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{formatINR(o.total)}</p>
                  <p className="mt-0.5 inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">{o.status}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}