import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileCheck, Printer, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop, orderAmount, ORDER_TRANSITIONS } from '../context/ShopContext'
import { PageHeader, Card, Badge, ConfirmDialog } from '../components/common/ui'
import { formatDateTime, inr, statusTone, titleCase } from '../utils/format'
import { printElement } from '../utils/csv'

// Shared styling
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm transition focus:outline-none focus-visible:ring-4'
const primaryBtn = `${btnBase} bg-emerald-600 font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:ring-emerald-500/30`
const secondaryBtn = `${btnBase} border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-300/40`
const dangerBtn = `${btnBase} border border-red-100 bg-red-50 font-semibold text-red-600 hover:bg-red-100 focus-visible:ring-red-300/40`
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function OrderDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, updateOrderStatus } = useShop()
  const [notes, setNotes] = useState('')
  const [cancelOpen, setCancelOpen] = useState(false)
  const order = state.orders.find((item) => item.id === id)
  const customer = state.customers.find((item) => item.id === order?.customerId)
  const prescription = state.prescriptions.find((item) => item.orderId === order?.id)

  if (!order) {
    return (
      <Card className={`${cardClass} text-center`}>
        <p className="font-bold text-slate-700">Order not found.</p>
        <Link to="/orders" className={`${primaryBtn} mt-4`}>Back to orders</Link>
      </Card>
    )
  }

  const stages = ['pending', 'prescription_required', 'confirmed', 'processing', 'ready_for_dispatch', 'out_for_delivery', 'delivered']
  const currentIndex = stages.indexOf(order.status)
  const nextStatuses = ORDER_TRANSITIONS[order.status] || []
  const total = orderAmount(order)

  const changeStatus = async (status) => {
    const result = await updateOrderStatus(order.id, status, notes)
    if (result.ok) {
      toast.success(`${order.id} updated to ${titleCase(status)}.`)
      setNotes('')
      if (status === 'cancelled') setCancelOpen(false)
    } else {
      toast.error(result.error)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.id}`}
        subtitle={`${order.customerName} · ${formatDateTime(order.orderDate)}`}
        actions={
          <>
            <button type="button" onClick={() => navigate('/orders')} className={secondaryBtn}><ArrowLeft size={16} /> Orders</button>
            <button type="button" className={secondaryBtn} onClick={() => printElement('order-invoice')}><Printer size={16} /> Print Invoice</button>
            {nextStatuses.includes('cancelled') && <button type="button" className={dangerBtn} onClick={() => setCancelOpen(true)}><XCircle size={16} /> Cancel Order</button>}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Timeline */}
          <Card className={cardClass}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Order Timeline</h3>
                <p className="text-xs text-slate-500">Status transitions are enforced to prevent invalid workflow steps.</p>
              </div>
              <Badge tone={statusTone(order.status)}>{titleCase(order.status)}</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
              {stages.map((stage, index) => {
                const done = currentIndex >= index && order.status !== 'cancelled'
                const active = order.status === stage
                return (
                  <div
                    key={stage}
                    className={`rounded-2xl border p-3 text-center transition ${
                      active
                        ? 'border-emerald-500 bg-emerald-600 shadow-md shadow-emerald-600/20'
                        : done
                          ? 'border-emerald-200 bg-emerald-50'
                          : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div
                      className={`mx-auto mb-2 h-3 w-3 rounded-full ${
                        active ? 'animate-pulse bg-white' : done ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    />
                    <p className={`text-[11px] font-bold leading-4 ${active ? 'text-white' : done ? 'text-emerald-800' : 'text-slate-500'}`}>
                      {titleCase(stage)}
                    </p>
                  </div>
                )
              })}
            </div>
            {order.status === 'cancelled' && (
              <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">This order was cancelled.</div>
            )}
          </Card>

          {/* Items */}
          <Card className={`${cardClass} overflow-hidden !p-0`}>
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">Items</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr>
                    <th className={th}>Medicine</th>
                    <th className={th}>Batch</th>
                    <th className={th}>Qty</th>
                    <th className={th}>Price</th>
                    <th className={th}>GST</th>
                    <th className={`${th} text-right`}>Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, index) => {
                    const batch = state.batches.find((entry) => entry.id === item.batchId)
                    const product = state.products.find((entry) => entry.id === item.productId)
                    const line = item.price * item.quantity
                    return (
                      <tr key={`${item.productId}-${index}`} className="transition hover:bg-emerald-50/40">
                        <td className={td}>
                          <p className="font-bold text-slate-900">{item.name || product?.name}</p>
                          {product?.prescriptionRequired && <div className="mt-1"><Badge tone="amber">Rx</Badge></div>}
                        </td>
                        <td className={td}>
                          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-700">{batch?.batchNumber || item.batchId || 'FEFO'}</span>
                        </td>
                        <td className={td}>{item.quantity}</td>
                        <td className={td}>{inr(item.price)}</td>
                        <td className={td}>{item.gstRate || product?.gstRate || 0}%</td>
                        <td className={`${td} text-right font-extrabold text-slate-900`}>{inr(line + line * ((item.gstRate || product?.gstRate || 0) / 100))}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Invoice */}
          <Card id="order-invoice" className={`${cardClass} sm:!p-8`}>
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h3 className="text-xl font-extrabold text-emerald-800">{state.settings.shop.name}</h3>
                <p className="mt-1 text-xs text-slate-500">{state.settings.shop.address}</p>
                <p className="text-xs text-slate-500">{state.settings.shop.phone} · {state.settings.shop.email}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-slate-900">Tax Invoice / Order Receipt</p>
                <p className="mt-1 font-mono text-xs text-slate-500">{order.id}</p>
                <p className="text-xs text-slate-500">{formatDateTime(order.orderDate)}</p>
              </div>
            </div>
            <div className="grid gap-4 py-5 md:grid-cols-2">
              <div>
                <p className="label">Billed To</p>
                <p className="font-bold text-slate-900">{order.customerName}</p>
                <p className="text-sm text-slate-500">{order.mobile}</p>
                <p className="text-sm text-slate-500">{order.deliveryAddress}</p>
              </div>
              <div className="md:text-right">
                <p className="label">Payment</p>
                <p className="font-bold text-slate-900">{titleCase(order.paymentMethod)} · {titleCase(order.paymentStatus)}</p>
                <p className="text-sm text-slate-500">{customer?.email || 'Guest checkout'}</p>
              </div>
            </div>
            <div className="ml-auto max-w-sm space-y-2 border-t border-slate-100 pt-5 text-sm">
              <Row label="Subtotal" value={inr(order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))} />
              <Row label="Estimated GST" value={inr(total - order.items.reduce((sum, item) => sum + item.price * item.quantity, 0))} />
              <div className="border-t border-slate-200 pt-3">
                <Row label="Grand Total" value={inr(total)} strong />
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-emerald-50/70 p-3 text-center text-xs text-emerald-900">{state.settings.operations.invoiceFooter}</p>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className={cardClass}>
            <h3 className="text-lg font-extrabold text-slate-900">Update Status</h3>
            <p className="mb-4 mt-1 text-xs text-slate-500">Allowed next steps: {nextStatuses.length ? nextStatuses.map(titleCase).join(', ') : 'None'}</p>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Internal note (optional)"
              className="min-h-24 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
            />
            <div className="mt-3 grid gap-2">
              {nextStatuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => changeStatus(status)}
                  className={`${status === 'cancelled' ? dangerBtn : primaryBtn} w-full`}
                >
                  Mark as {titleCase(status)}
                </button>
              ))}
              {!nextStatuses.length && (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">This order is in a final state.</p>
              )}
            </div>
          </Card>

          <Card className={cardClass}>
            <h3 className="text-lg font-extrabold text-slate-900">Customer</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <p><span className="block text-xs font-semibold text-slate-400">Name</span><strong className="text-slate-900">{customer?.name || order.customerName}</strong></p>
              <p><span className="block text-xs font-semibold text-slate-400">Mobile</span>{order.mobile}</p>
              <p><span className="block text-xs font-semibold text-slate-400">Email</span>{customer?.email || '—'}</p>
              <p><span className="block text-xs font-semibold text-slate-400">Address</span>{order.deliveryAddress}</p>
            </div>
          </Card>

          <Card className={cardClass}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Prescription</h3>
              {prescription && <Badge tone={prescription.status === 'verified' ? 'green' : prescription.status === 'rejected' ? 'red' : 'amber'}>{titleCase(prescription.status)}</Badge>}
            </div>
            {prescription ? (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><FileCheck size={20} /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{prescription.documentName}</p>
                    <p className="text-xs text-slate-500">Uploaded {formatDateTime(prescription.uploadedAt)}</p>
                  </div>
                </div>
                <Link to="/prescriptions" className={`${secondaryBtn} mt-4 w-full !py-2 text-xs`}>Open verification queue</Link>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">No prescription attached to this order.</p>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={() => changeStatus('cancelled')} title="Cancel order" message={`Cancel ${order.id}? Stock deducted for this order will be restored if applicable.`} />
    </div>
  )
}

const Row = ({ label, value, strong = false }) => (
  <div className="flex items-center justify-between">
    <span className={strong ? 'font-extrabold text-slate-900' : 'text-slate-500'}>{label}</span>
    <span className={strong ? 'text-xl font-extrabold text-emerald-800' : 'font-bold text-slate-800'}>{value}</span>
  </div>
)