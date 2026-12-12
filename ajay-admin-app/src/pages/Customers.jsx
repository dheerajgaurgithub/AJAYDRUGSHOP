import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Plus, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar, SearchInput, Select, Pagination, Modal, Field, Input, EmptyState } from '../components/common/ui'
import { formatDate, inr, statusTone, titleCase } from '../utils/format'
import { orderAmount } from '../context/ShopContext'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function Customers() {
  const { state, addCustomer, updateCustomerStatus } = useShop()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', mobile: '', email: '', address: '', city: '', state: '', pin: '' })
  const pageSize = 8

  const rows = useMemo(() => {
    let list = [...state.customers]
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((customer) => [customer.name, customer.mobile, customer.email, customer.city].join(' ').toLowerCase().includes(term))
    }
    if (status !== 'all') list = list.filter((customer) => customer.status === status)
    return list.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt))
  }, [state.customers, search, status])

  const paged = rows.slice((page - 1) * pageSize, page * pageSize)
  const spendByCustomer = useMemo(() => state.orders.reduce((acc, order) => {
    if (order.status === 'cancelled') return acc
    acc[order.customerId] = (acc[order.customerId] || 0) + orderAmount(order)
    return acc
  }, {}), [state.orders])

  const save = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.mobile.trim()) return toast.error('Name and mobile are required.')
    addCustomer(form)
    toast.success('Customer added.')
    setOpen(false)
    setForm({ name: '', mobile: '', email: '', address: '', city: '', state: '', pin: '' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Registered customers, order history and contact details."
        actions={<button type="button" className={primaryBtn} onClick={() => setOpen(true)}><Plus size={17} /> Add Customer</button>}
      />

      <Card className={`${cardClass} !p-4`}>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search customer..." />
          <Select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}>
            <option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </Select>
        </div>
      </Card>

      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Customer</th>
                <th className={th}>Mobile</th>
                <th className={th}>Email</th>
                <th className={th}>Registered</th>
                <th className={th}>Orders</th>
                <th className={th}>Purchase Value</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((customer) => (
                <tr key={customer.id} className="transition hover:bg-emerald-50/40">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Avatar name={customer.name} className="h-10 w-10 rounded-xl" />
                      <div>
                        <p className="font-bold text-slate-900">{customer.name}</p>
                        <p className="text-xs text-slate-500">{customer.city}, {customer.state}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>{customer.mobile}</td>
                  <td className={td}>{customer.email || '—'}</td>
                  <td className={td}>{formatDate(customer.registeredAt)}</td>
                  <td className={td}>{state.orders.filter((order) => order.customerId === customer.id).length}</td>
                  <td className={`${td} font-extrabold text-slate-900`}>{inr(spendByCustomer[customer.id] || 0)}</td>
                  <td className={td}><Badge tone={statusTone(customer.status)}>{titleCase(customer.status)}</Badge></td>
                  <td className={td}>
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/customers/${customer.id}`}
                        title="View customer"
                        aria-label="View customer"
                        className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => { updateCustomerStatus(customer.id, customer.status === 'active' ? 'inactive' : 'active'); toast.success('Status updated.') }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                      >
                        {customer.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!paged.length && <div className="p-6"><EmptyState title="No customers" message="Customer records will appear here." icon={Users} /></div>}
        <div className="border-t border-slate-100 bg-slate-50/40 p-4"><Pagination page={page} pageSize={pageSize} total={rows.length} onPage={setPage} /></div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Customer">
        <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
          <Field label="Full name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Mobile *"><Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="PIN code"><Input value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} /></Field>
          <Field label="Address" className="md:col-span-2"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
          <Field label="City"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label="State"><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></Field>
          <div className="flex justify-end gap-2 md:col-span-2">
            <button type="button" className={secondaryBtn} onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className={primaryBtn}>Save Customer</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}