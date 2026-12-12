import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react'
import { useShop, orderAmount } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar } from '../components/common/ui'
import { formatDate, formatDateTime, inr, statusTone, titleCase } from '../utils/format'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function CustomerDetails() {
  const { id } = useParams()
  const { state } = useShop()
  const customer = state.customers.find((item) => item.id === id)
  const orders = state.orders.filter((order) => order.customerId === id).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
  const prescriptions = state.prescriptions.filter((item) => item.customerId === id)
  const spend = orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + orderAmount(order), 0)

  if (!customer) {
    return (
      <Card className={`${cardClass} text-center`}>
        <p className="font-bold text-slate-900">Customer not found.</p>
        <Link to="/customers" className={`${primaryBtn} mt-4`}>Back</Link>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer.name}
        subtitle={`Customer since ${formatDate(customer.registeredAt)}`}
        actions={<Link to="/customers" className={secondaryBtn}><ArrowLeft size={16} /> Customers</Link>}
      />

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        {/* Profile */}
        <Card className={`${cardClass} h-fit overflow-hidden !p-0`}>
          <div className="h-20 bg-gradient-to-r from-emerald-600 to-teal-700" />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex items-end gap-4">
              <Avatar name={customer.name} className="h-20 w-20 rounded-3xl border-4 border-white text-2xl shadow-md" />
              <div className="pb-1">
                <Badge tone={statusTone(customer.status)}>{titleCase(customer.status)}</Badge>
              </div>
            </div>

            <div className="mt-6 space-y-3 text-sm text-slate-700">
              <p className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Mail size={16} /></span>
                {customer.email || 'No email'}
              </p>
              <p className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><MapPin size={16} /></span>
                <span className="pt-1.5">{[customer.address, customer.city, customer.state, customer.pin].filter(Boolean).join(', ') || 'No saved address'}</span>
              </p>
              <p className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Phone size={16} /></span>
                <span className="font-semibold text-slate-900">{customer.mobile}</span>
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                <p className="text-xs font-semibold text-emerald-700">Orders</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{orders.length}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-500">Total spend</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{inr(spend)}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          {/* Order history */}
          <Card className={`${cardClass} overflow-hidden !p-0`}>
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">Order History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr>
                    <th className={th}>Order</th>
                    <th className={th}>Date</th>
                    <th className={th}>Items</th>
                    <th className={th}>Total</th>
                    <th className={th}>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-emerald-50/40">
                      <td className={td}>
                        <Link className="rounded-md bg-emerald-50 px-2 py-1 font-mono text-xs font-bold text-emerald-700 hover:bg-emerald-100" to={`/orders/${order.id}`}>{order.id}</Link>
                      </td>
                      <td className={td}>{formatDateTime(order.orderDate)}</td>
                      <td className={td}>{order.items.length}</td>
                      <td className={`${td} font-extrabold text-slate-900`}>{inr(orderAmount(order))}</td>
                      <td className={td}><Badge tone={statusTone(order.status)}>{titleCase(order.status)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!orders.length && <p className="p-8 text-center text-sm text-slate-500">No orders yet.</p>}
          </Card>

          {/* Prescriptions */}
          <Card className={cardClass}>
            <h3 className="text-lg font-extrabold text-slate-900">Prescription Records</h3>
            <div className="mt-4 space-y-2">
              {prescriptions.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-sm">
                  <span className="font-mono text-xs font-bold text-slate-700">{item.id}</span>
                  <Badge tone={statusTone(item.status)}>{titleCase(item.status)}</Badge>
                </div>
              ))}
              {!prescriptions.length && (
                <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">
                  No prescription records.
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}