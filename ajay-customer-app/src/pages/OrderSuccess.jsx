import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, Package, ArrowRight, FileText } from 'lucide-react'
import { orderService } from '../services'
import { formatINR, TRACKING_STEPS, statusIndex } from '../utils/helpers'
import NotFound from './NotFound'

const heading = "font-['Manrope',sans-serif]"

export default function OrderSuccess() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    let active = true
    orderService.getById(orderId)
      .then((data) => { if (active) setOrder(data || null) })
      .catch(() => { if (active) setOrder(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [orderId])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#BFDBFE] border-t-[#2F6BFF]" />
      </div>
    )
  }
  if (!order) return <NotFound />

  const needsVerification = order.status === 'Prescription Verification Required'

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 font-['Inter',sans-serif] text-[#1E293B]/80 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-[#1E293B]/10 bg-white p-8 text-center shadow-xl sm:p-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"
        >
          <CheckCircle size={44} className="text-emerald-600" />
        </motion.div>

        <h1 className={`${heading} mt-5 text-3xl font-bold tracking-tight text-[#1E293B]`}>Order Placed Successfully!</h1>
        <p className="mt-2 text-[#1E293B]/60">
          Thank you! Your order has been created and is linked to your account.
        </p>

        <div className="mt-6 inline-flex flex-col items-center rounded-2xl bg-[#2F6BFF]/10 px-8 py-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#2F6BFF]">Order ID</span>
          <span className={`${heading} text-xl font-bold text-[#2F6BFF]`}>{order.id}</span>
        </div>

        {needsVerification && (
          <div className="mx-auto mt-6 flex max-w-md items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <FileText size={18} className="mt-0.5 shrink-0" />
            <p>
              <strong>Prescription verification required.</strong> Your order contains prescription medicines and
              will remain pending until our team verifies the uploaded prescription.
            </p>
          </div>
        )}

        {/* Timeline */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            {TRACKING_STEPS.slice(0, 5).map((step, i) => {
              const current = statusIndex(order.status)
              const done = !needsVerification && i <= current
              const active = order.status === step
              return (
                <div key={step} className="flex flex-1 flex-col items-center">
                  <div className={`h-3 w-3 rounded-full ${done || active ? 'bg-[#2F6BFF]' : 'bg-[#2F6BFF]/15'}`} />
                  <span className={`mt-2 hidden text-[10px] sm:block ${done || active ? 'font-semibold text-[#2F6BFF]' : 'text-[#1E293B]/45'}`}>
                    {step}
                  </span>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-sm font-medium text-[#1E293B]/70">
            Current status: <span className="font-bold text-[#2F6BFF]">{order.status}</span>
          </p>
        </div>

        {/* Summary */}
        <div className="mt-8 rounded-2xl border border-[#1E293B]/10 bg-[#DBEAFE]/25 p-5 text-left">
          <h3 className={`${heading} text-sm font-semibold uppercase tracking-wide text-[#1E293B]/60`}>Order Summary</h3>
          <div className="mt-3 space-y-2">
            {order.items.map((i) => (
              <div key={i.id} className="flex justify-between text-sm">
                <span className="text-[#1E293B]/70">{i.name} × {i.qty}</span>
                <span className="font-medium text-[#1E293B]">{formatINR(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1.5 border-t border-[#1E293B]/15 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-[#1E293B]/60">Delivery</span><span className="text-[#1E293B]">{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</span></div>
            <div className="flex justify-between"><span className="text-[#1E293B]/60">Payment</span><span className="text-[#1E293B]">{order.paymentMethod?.toUpperCase() || 'COD'}</span></div>
            <div className={`${heading} flex justify-between border-t border-[#1E293B]/15 pt-2 text-lg font-extrabold text-[#1E293B]`}>
              <span>Total</span><span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={`/account/orders/${order.id}`} className="btn-primary !px-6">
            <Package size={16} /> View Order
          </Link>
          <Link to="/shop" className="btn-outline !px-6">
            Continue Shopping <ArrowRight size={15} />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
