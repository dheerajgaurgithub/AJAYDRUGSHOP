import { useMemo, useState } from 'react'
import { Download, Eye, Receipt } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { InvoicePreview } from './Billing'
import { PageHeader, Card, Badge, SearchInput, Select, Pagination, Modal, EmptyState } from '../components/common/ui'
import { downloadCSV } from '../utils/csv'
import { formatDateTime, inr, statusTone, titleCase } from '../utils/format'

// Shared styling
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function Sales() {
  const { state } = useShop()
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const pageSize = 8

  const rows = useMemo(() => {
    let list = [...state.sales].sort((a, b) => new Date(b.saleDate) - new Date(a.saleDate))
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((sale) => [sale.invoiceNumber, sale.customerName, sale.paymentMethod].join(' ').toLowerCase().includes(term))
    }
    if (method !== 'all') list = list.filter((sale) => sale.paymentMethod === method)
    return list
  }, [state.sales, search, method])

  const paged = rows.slice((page - 1) * pageSize, page * pageSize)
  const exportRows = rows.map((sale) => ({
    invoice: sale.invoiceNumber,
    date: sale.saleDate,
    customer: sale.customerName,
    items: sale.items.length,
    total: sale.total,
    paymentMethod: sale.paymentMethod,
    paymentStatus: sale.paymentStatus,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales History"
        subtitle="Invoices generated through billing and completed transactions."
        actions={<button type="button" className={secondaryBtn} onClick={() => downloadCSV('ajay-sales.csv', exportRows)}><Download size={16} /> Export CSV</button>}
      />

      <Card className={`${cardClass} !p-4`}>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search invoice or customer..." />
          <Select value={method} onChange={(event) => { setMethod(event.target.value); setPage(1) }}>
            <option value="all">All payment methods</option>
            {['cash', 'upi', 'cod'].map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
          </Select>
        </div>
      </Card>

      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Invoice</th>
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={th}>Products</th>
                <th className={th}>Total</th>
                <th className={th}>Payment</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((sale) => (
                <tr key={sale.id} className="transition hover:bg-emerald-50/40">
                  <td className={td}>
                    <span className="rounded-md bg-emerald-50 px-2 py-1 font-mono text-xs font-bold text-emerald-700">{sale.invoiceNumber}</span>
                  </td>
                  <td className={td}>{formatDateTime(sale.saleDate)}</td>
                  <td className={`${td} font-bold text-slate-900`}>{sale.customerName}</td>
                  <td className={td}>{sale.items.reduce((sum, item) => sum + item.quantity, 0)} units</td>
                  <td className={`${td} font-extrabold text-slate-900`}>{inr(sale.total)}</td>
                  <td className={td}><Badge tone={sale.paymentStatus === 'paid' ? 'green' : 'amber'}>{titleCase(sale.paymentMethod)} · {titleCase(sale.paymentStatus)}</Badge></td>
                  <td className={td}><Badge tone={statusTone(sale.status)}>{titleCase(sale.status)}</Badge></td>
                  <td className={`${td} text-right`}>
                    <button
                      type="button"
                      onClick={() => setSelected(sale)}
                      title="View invoice"
                      aria-label="View invoice"
                      className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!paged.length && <div className="p-6"><EmptyState title="No sales" message="Completed POS invoices will appear here." icon={Receipt} /></div>}
        <div className="border-t border-slate-100 bg-slate-50/40 p-4"><Pagination page={page} pageSize={pageSize} total={rows.length} onPage={setPage} /></div>
      </Card>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.invoiceNumber || 'Invoice'} wide>
        {selected && <InvoicePreview sale={selected} customer={state.customers.find((customer) => customer.id === selected.customerId)} onClose={() => setSelected(null)} />}
      </Modal>
    </div>
  )
}