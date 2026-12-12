import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, Eye, XCircle } from 'lucide-react'
import { useOrders } from '../context/OrderContext'
import { formatINR } from '../utils/helpers'

/* Design tokens — Emerald #059669 · Deep Teal #0F3D3A · Slate text · soft Mint surfaces */
const heading = "font-['Manrope',sans-serif]"

const statusColors = {
  'Pending': 'bg-amber-100 text-amber-800',
  'Prescription Verification Required': 'bg-orange-100 text-orange-800',
  'Confirmed': 'bg-teal-100 text-teal-800',
  'Processing': 'bg-sky-100 text-sky-800',
  'Ready for Dispatch': 'bg-violet-100 text-violet-800',
  'Out for Delivery': 'bg-emerald-600 text-white',
  'Delivered': 'bg-emerald-100 text-emerald-800',
  'Cancelled': 'bg-red-100 text-red-700',
}

const ghostBtn =
  'rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20'

export default function MyOrders() {
  const { orders, cancelOrder } = useOrders()
  const [confirmCancel, setConfirmCancel] = useState(null)

  return (
    <div className="space-y-5 font-['Inter',sans-serif] text-slate-600">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <h2 className={`${heading} text-xl font-extrabold tracking-tight text-slate-900`}>My Orders</h2>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
            <Package size={32} />
          </span>
          <p className="mt-4 text-sm text-slate-500">You haven't placed any orders yet.</p>
          <Link
            to="/shop"
            className={`${heading} mt-6 inline-flex rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30`}
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o, i) => (
            <motion.div
              key={o.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm transition duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Package size={20} />
                  </span>
                  <div>
                    <p className={`${heading} text-sm font-bold text-slate-900`}>{o.id}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} ·{' '}
                      {new Date(o.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[o.status] || 'bg-slate-100 text-slate-700'}`}>
                    {o.status}
                  </span>
                  <span className={`${heading} text-base font-extrabold text-slate-900`}>{formatINR(o.total)}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="max-w-md truncate text-sm text-slate-500">
                  {o.items.length} item(s): {o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/account/orders/${o.id}`} className={`${ghostBtn} flex items-center gap-1.5`}>
                    <Eye size={13} /> Details
                  </Link>
                  <Link to={`/account/orders/${o.id}/track`} className={ghostBtn}>
                    Track
                  </Link>
                  {!['Delivered', 'Cancelled'].includes(o.status) && (
                    confirmCancel === o.id ? (
                      <button
                        onClick={() => { cancelOrder(o.id); setConfirmCancel(null) }}
                        className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-red-600/20 transition hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-500/30"
                      >
                        Confirm Cancel
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmCancel(o.id)}
                        className="flex items-center gap-1 rounded-full border border-red-200 bg-red-50/60 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-500/30"
                      >
                        <XCircle size={13} /> Cancel
                      </button>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}