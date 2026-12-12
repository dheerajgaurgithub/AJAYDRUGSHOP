import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Truck, XCircle } from 'lucide-react'
import { orderService } from '../services'
import { TRACKING_STEPS, statusIndex } from '../utils/helpers'
import NotFound from './NotFound'

const heading = "font-['Manrope',sans-serif]"

export default function OrderTracking() {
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

  const cancelled = order.status === 'Cancelled'
  const currentIdx = statusIndex(order.status)

  return (
    <div className="space-y-6 font-['Inter',sans-serif] text-[#1E293B]/80">
      <Link to={`/account/orders/${order.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F6BFF] hover:underline">
        <ArrowLeft size={15} /> Back to order
      </Link>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#1E293B]/10 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`${heading} text-lg font-bold text-[#1E293B]`}>Track Order {order.id}</h2>
            <p className="text-xs text-[#1E293B]/55">
              Placed {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          {cancelled && (
            <span className="flex items-center gap-1.5 rounded-full bg-red-100 px-4 py-1.5 text-sm font-semibold text-red-700">
              <XCircle size={15} /> Order Cancelled
            </span>
          )}
        </div>

        {cancelled ? (
          <div className="rounded-xl bg-red-50 p-5 text-center text-sm text-red-700">
            This order was cancelled. If this was a mistake, please place a new order.
          </div>
        ) : order.status === 'Prescription Verification Required' ? (
          <div className="rounded-xl bg-amber-50 p-6 text-center">
            <Truck size={32} className="mx-auto text-amber-500" />
            <h3 className={`${heading} mt-3 text-base font-bold text-amber-900`}>Prescription Verification Required</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-amber-800">
              Your order contains prescription medicines. It is on hold until our pharmacy team verifies your
              uploaded prescription. You will be notified once verification is complete.
            </p>
          </div>
        ) : (
          <div className="relative">
            {TRACKING_STEPS.map((step, i) => {
              const done = i < currentIdx || (i === currentIdx && order.status === step)
              const isCurrent = order.status === step
              const reached = i <= currentIdx
              return (
                <div key={step} className="relative flex gap-4 pb-8 last:pb-0">
                  {i < TRACKING_STEPS.length - 1 && (
                    <div className={`absolute left-[15px] top-8 h-full w-0.5 ${reached && i < currentIdx ? 'bg-[#2F6BFF]' : 'bg-[#2F6BFF]/15'}`} />
                  )}
                  <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isCurrent ? 'bg-[#2F6BFF] text-white shadow-lg shadow-[#2F6BFF]/40' : done ? 'bg-[#2F6BFF]/10 text-[#2F6BFF]' : 'bg-[#DBEAFE]/40 text-[#1E293B]/50'
                  }`}>
                    {done && !isCurrent ? <Check size={15} /> : <span className="text-xs font-bold">{i + 1}</span>}
                  </div>
                  <div className="pt-1">
                    <p className={`text-sm font-semibold ${isCurrent ? 'text-[#2F6BFF]' : done ? 'text-[#1E293B]' : 'text-[#1E293B]/50'}`}>
                      {step}
                      {isCurrent && <span className="ml-2 rounded-full bg-[#2F6BFF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">Current</span>}
                    </p>
                    {isCurrent && (
                      <p className="mt-1 text-xs text-[#1E293B]/60">
                        {order.status === 'Delivered'
                          ? 'Your order has been delivered. Thank you for shopping with us!'
                          : 'Your order is at this stage. We will keep you updated.'}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </motion.div>
    </div>
  )
}
