import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Upload } from 'lucide-react'
import { useOrders } from '../context/OrderContext'
import { formatINR } from '../utils/helpers'

const heading = "font-['Manrope',sans-serif]"
const btnPrimary = `${heading} inline-flex items-center justify-center gap-2 rounded-full bg-[#2F6BFF] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`

export default function PrescriptionRecords() {
  const { prescriptions, orders } = useOrders()
  const rxOrders = orders.filter((o) => o.items.some((i) => i.prescription))

  return (
    <div className="space-y-6 font-['Inter',sans-serif] text-[#1E293B]/80">
      <h2 className={`${heading} text-xl font-bold tracking-tight text-[#1E293B]`}>Prescription Records</h2>

      {prescriptions.length === 0 && rxOrders.length === 0 ? (
        <div className="py-20 text-center">
          <FileText size={44} className="mx-auto text-[#2F6BFF]" />
          <p className="mt-4 text-sm text-[#1E293B]/60">No prescription records yet.</p>
          <p className="mt-1 text-xs text-[#1E293B]/50">Prescriptions are uploaded during checkout for Rx medicines.</p>
          <Link to="/shop" className={`${btnPrimary} mt-6`}>Browse Medicines</Link>
        </div>
      ) : (
        <>
          {prescriptions.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {prescriptions.map((rx, i) => (
                <motion.div
                  key={rx.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-[#1E293B]/10 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2F6BFF]/10 text-[#2F6BFF]">
                      <FileText size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1E293B]">{rx.documentName || rx.fileName || 'Prescription'}</p>
                      <p className="text-xs text-[#1E293B]/55">{rx.id} · {new Date(rx.uploadedAt).toLocaleDateString('en-IN')}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        {rx.statusLabel || rx.status}
                      </span>
                    </div>
                  </div>
                  {rx.orderId && (
                    <Link to={`/account/orders/${rx.orderId}`} className="mt-3 inline-block text-xs font-semibold text-[#2F6BFF] hover:underline">
                      View order {rx.orderId} →
                    </Link>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[#1E293B]/10 bg-white p-6 shadow-sm">
            <h3 className={`${heading} mb-4 text-base font-bold text-[#1E293B]`}>Orders with Prescription Medicines</h3>
            {rxOrders.length === 0 ? (
              <p className="text-sm text-[#1E293B]/60">No orders contain prescription medicines.</p>
            ) : (
              <div className="divide-y divide-[#1E293B]/15 border-y border-[#1E293B]/15">
                {rxOrders.map((o) => (
                  <Link key={o.id} to={`/account/orders/${o.id}`} className="flex items-center justify-between gap-4 py-3 transition hover:bg-[#DBEAFE]/25">
                    <div className="min-w-0">
                      <p className={`${heading} text-sm font-bold text-[#1E293B]`}>{o.id}</p>
                      <p className="truncate text-xs text-[#1E293B]/55">
                        {o.items.filter((i) => i.prescription).map((i) => i.name).join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`${heading} text-sm font-bold text-[#1E293B]`}>{formatINR(o.total)}</p>
                      <p className="text-xs font-medium text-amber-700">{o.status}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#2F6BFF]/15 bg-[#2F6BFF]/5 p-4 text-xs text-[#2F6BFF]">
            <Upload size={15} /> Upload prescriptions during checkout. Orders remain pending until verified by our pharmacy team.
          </div>
        </>
      )}
    </div>
  )
}
