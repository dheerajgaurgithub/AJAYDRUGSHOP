import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, FileText, Truck } from 'lucide-react'
import { orderService } from '../services'
import { formatINR } from '../utils/helpers'
import NotFound from './NotFound'

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"
const fontImport = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`

const statusColors = {
  'Pending': 'bg-amber-100 text-amber-800',
  'Prescription Verification Required': 'bg-orange-100 text-orange-800',
  'Confirmed': 'bg-[#2F6BFF]/10 text-[#2F6BFF]',
  'Processing': 'bg-indigo-100 text-indigo-800',
  'Ready for Dispatch': 'bg-violet-100 text-violet-800',
  'Out for Delivery': 'bg-[#2F6BFF] text-white',
  'Delivered': 'bg-emerald-100 text-emerald-800',
  'Cancelled': 'bg-red-100 text-red-700',
}

export default function OrderDetails() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    orderService.getById(orderId)
      .then((data) => { if (active) setOrder(data || null) })
      .catch(() => { if (active) setOrder(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#BFDBFE] border-t-[#2F6BFF]" />
      </div>
    )
  }
  if (!order) return <NotFound />

  return (
    <div className="space-y-10 font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{fontImport}</style>

      <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F6BFF] hover:underline">
        <ArrowLeft size={15} /> Back to orders
      </Link>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`${heading} text-2xl font-bold tracking-tight text-[#1E293B]`}>Order {order.id}</h2>
            <p className="mt-1 text-xs text-[#1E293B]/55">
              Placed on {new Date(order.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${statusColors[order.status] || 'bg-[#DBEAFE]/40 text-[#1E293B]'}`}>
            {order.status}
          </span>
        </div>

        {order.status === 'Prescription Verification Required' && (
          <div className="mt-5 flex items-start gap-3 border-l-2 border-amber-500 bg-amber-50 p-4 text-sm text-amber-900">
            <FileText size={18} className="mt-0.5 shrink-0" />
            <p>This order contains prescription medicines and is pending prescription verification. It will not ship until approved.</p>
          </div>
        )}

        <Link
          to={`/account/orders/${order.id}/track`}
          className={`${heading} mt-6 inline-flex items-center gap-2 rounded-full bg-[#2F6BFF] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`}
        >
          <Truck size={15} /> Track Order
        </Link>
      </motion.div>

      {/* Items */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <h3 className={`${heading} mb-3 text-lg font-bold text-[#1E293B]`}>Items</h3>
        <div className="divide-y divide-[#1E293B]/15 border-y border-[#1E293B]/15">
          {order.items.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1E293B]">
                  {i.name} <span className="text-[#1E293B]/50">× {i.qty}</span>
                </p>
                <p className="text-xs text-[#1E293B]/55">{i.packSize || 'Medicine'}</p>
              </div>
              <div className="text-right">
                <p className={`${heading} text-sm font-bold text-[#1E293B]`}>{formatINR(i.price * i.qty)}</p>
                <p className="text-xs text-[#1E293B]/50 line-through">{formatINR(i.mrp * i.qty)}</p>
              </div>
            </div>
          ))}
        </div>
        <dl className="ml-auto mt-5 max-w-sm space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-[#1E293B]/60">Subtotal</dt><dd className="text-[#1E293B]">{formatINR(order.subtotal)}</dd></div>
          <div className="flex justify-between font-medium text-[#2F6BFF]"><dt>Discount</dt><dd>-{formatINR(order.discount)}</dd></div>
          <div className="flex justify-between"><dt className="text-[#1E293B]/60">Delivery</dt><dd className="text-[#1E293B]">{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</dd></div>
          <div className={`${heading} flex justify-between border-t border-[#1E293B]/20 pt-3 text-lg font-extrabold text-[#1E293B]`}>
            <dt>Total</dt><dd>{formatINR(order.total)}</dd>
          </div>
        </dl>
      </motion.div>

      {/* Address & payment */}
      <div className="grid gap-8 sm:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="border-t border-[#1E293B]/15 pt-5">
          <h3 className={`${heading} mb-3 flex items-center gap-2 text-base font-bold text-[#1E293B]`}><MapPin size={16} className="text-[#2F6BFF]" /> Delivery Address</h3>
          <p className="text-sm text-[#1E293B]/75">
            {order.customer.name}<br />{order.customer.mobile}<br />{order.customer.email}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/75">
            {order.address.house}, {order.address.street}, {order.address.area}, {order.address.city}, {order.address.state} — {order.address.pin}
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="border-t border-[#1E293B]/15 pt-5">
          <h3 className={`${heading} mb-3 text-base font-bold text-[#1E293B]`}>Payment</h3>
          <p className="text-sm capitalize text-[#1E293B]/75">{order.paymentMethod.replace('-', ' ')}</p>
          <p className="mt-1 text-xs text-[#1E293B]/55">{order.paymentStatus}</p>
          {order.prescriptionFile && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#1E293B]/65">
              <FileText size={13} className="text-[#2F6BFF]" /> Prescription: {order.prescriptionFile.name}
            </p>
          )}
        </motion.div>
      </div>
    </div>
  )
}