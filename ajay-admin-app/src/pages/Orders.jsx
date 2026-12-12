import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Eye, PackageCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop, orderAmount, canTransitionOrder } from '../context/ShopContext'
import { PageHeader, Card, Badge, SearchInput, Select, Pagination, EmptyState } from '../components/common/ui'
import { formatDateTime, inr, statusTone, titleCase } from '../utils/format'

// Shared styling
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function Orders() {
  const { state, updateOrderStatus } = useShop()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [payment, setPayment] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 8

  const rows = useMemo(() => {
    let list = [...state.orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((order) => [order.id, order.customerName, order.mobile, order.deliveryAddress].join(' ').toLowerCase().includes(term))
    }
    if (status !== 'all') list = list.filter((order) => order.status === status)
    if (payment !== 'all') list = list.filter((order) => order.paymentMethod === payment)
    return list
  }, [state.orders, search, status, payment])

  const paged = rows.slice((page - 1) * pageSize, page * pageSize)

  const quickConfirm = async (order) => {
    const result = await updateOrderStatus(order.id, 'confirmed')
    if (result.ok) toast.success(`${order.id} confirmed.`)
    else toast.error(result.error)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Orders" subtitle="Track customer orders, prescriptions, payment and delivery status." />

      <Card className={`${cardClass} !p-4`}>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search order ID, customer, mobile..." />
          <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}>
            <option value="all">All statuses</option>
            {['pending', 'prescription_required', 'confirmed', 'processing', 'ready_for_dispatch', 'out_for_delivery', 'delivered', 'cancelled'].map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
          </Select>
          <Select value={payment} onChange={(event) => { setPayment(event.target.value); setPage(1) }}>
            <option value="all">All payments</option>
            {['cash', 'upi', 'cod'].map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
          </Select>
        </div>
      </Card>

      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={th}>Items</th>
                <th className={th}>Total</th>
                <th className={th}>Payment</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((order) => (
                <tr key={order.id} className="transition hover:bg-emerald-50/40">
                  <td className={td}>
                    <Link
                      to={`/orders/${order.id}`}
                      className="rounded-md bg-emerald-50 px-2 py-1 font-mono text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td className={td}>
                    <p className="font-bold text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500">{order.mobile}</p>
                  </td>
                  <td className={td}>{formatDateTime(order.orderDate)}</td>
                  <td className={td}>{order.items.reduce((sum, item) => sum + item.quantity, 0)} units</td>
                  <td className={`${td} font-extrabold text-slate-900`}>{inr(orderAmount(order))}</td>
                  <td className={td}><Badge tone={order.paymentStatus === 'paid' ? 'green' : order.paymentStatus === 'refunded' ? 'blue' : 'amber'}>{titleCase(order.paymentMethod)} · {titleCase(order.paymentStatus)}</Badge></td>
                  <td className={td}><Badge tone={statusTone(order.status)}>{titleCase(order.status)}</Badge></td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/orders/${order.id}`}
                        title="View order"
                        aria-label="View order"
                        className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                      >
                        <Eye size={16} />
                      </Link>
                      {canTransitionOrder(order.status, 'confirmed') && (
                        <button
                          type="button"
                          onClick={() => quickConfirm(order)}
                          title="Confirm"
                          aria-label="Confirm order"
                          className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          <PackageCheck size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!paged.length && <div className="p-6"><EmptyState title="No orders found" message="Try changing the filters." icon={ClipboardList} /></div>}
        <div className="border-t border-slate-100 bg-slate-50/40 p-4"><Pagination page={page} pageSize={pageSize} total={rows.length} onPage={setPage} /></div>
      </Card>
    </div>
  )
}