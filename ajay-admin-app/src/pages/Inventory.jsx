import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Boxes, CalendarClock, PackageX, Plus, Wallet } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, SearchInput, Select, EmptyState } from '../components/common/ui'
import StatCardComponent from '../components/dashboard/StatCard'
import { formatDate, formatDateTime, inr, titleCase } from '../utils/format'
import { batchHealth, daysToExpiry, healthTone, sellableQuantity } from '../utils/inventory'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function Inventory() {
  const { state } = useShop()
  const [search, setSearch] = useState('')
  const [healthFilter, setHealthFilter] = useState('all')
  const lowThreshold = state.settings.operations.lowStockThreshold
  const expiryThreshold = state.settings.operations.expiryAlertThresholdDays

  const enriched = useMemo(() => state.batches.map((batch) => {
    const product = state.products.find((item) => item.id === batch.productId)
    const health = batchHealth(batch, lowThreshold, expiryThreshold)
    return { ...batch, product, health, qty: sellableQuantity(batch), expiryDays: daysToExpiry(batch) }
  }), [state.batches, state.products, lowThreshold, expiryThreshold])

  const stats = useMemo(() => ({
    items: enriched.length,
    quantity: enriched.reduce((sum, batch) => sum + batch.qty, 0),
    value: enriched.reduce((sum, batch) => sum + batch.qty * (Number(batch.purchasePrice) || 0), 0),
    low: enriched.filter((batch) => batch.health === 'low-stock').length,
    out: enriched.filter((batch) => batch.health === 'out-of-stock').length,
    expiring: enriched.filter((batch) => batch.health === 'near-expiry').length,
    expired: enriched.filter((batch) => batch.health === 'expired').length,
  }), [enriched])

  const rows = useMemo(() => {
    let list = enriched
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((batch) => [batch.batchNumber, batch.product?.name, batch.purchaseRef].join(' ').toLowerCase().includes(term))
    }
    if (healthFilter !== 'all') list = list.filter((batch) => batch.health === healthFilter)
    return list.sort((a, b) => String(a.expiryDate).localeCompare(String(b.expiryDate)))
  }, [enriched, search, healthFilter])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        subtitle="Batch-wise stock, valuation, expiry and movement history."
        actions={<Link to="/inventory/batches" className={primaryBtn}><Plus size={17} /> Manage Batches</Link>}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardComponent title="Stock Items" value={stats.items} subtitle="Batch records" icon={Boxes} tone="sky" />
        <StatCardComponent title="Sellable Quantity" value={stats.quantity} subtitle="Excludes expired batches" icon={PackageX} tone="emerald" />
        <StatCardComponent title="Stock Value" value={inr(stats.value)} subtitle="At purchase cost" icon={Wallet} tone="violet" />
        <StatCardComponent title="Alerts" value={stats.low + stats.out + stats.expiring + stats.expired} subtitle={`${stats.low} low · ${stats.expiring} expiring`} icon={CalendarClock} tone="amber" />
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MiniStat label="Low stock" value={stats.low} tone="amber" />
        <MiniStat label="Out of stock" value={stats.out} tone="red" />
        <MiniStat label="Near expiry" value={stats.expiring} tone="amber" />
        <MiniStat label="Expired" value={stats.expired} tone="red" />
      </div>

      {/* Batch stock */}
      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Search batch, product, reference..." />
          <Select value={healthFilter} onChange={(event) => setHealthFilter(event.target.value)}>
            <option value="all">All health statuses</option>
            {['healthy', 'low-stock', 'near-expiry', 'out-of-stock', 'expired'].map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
          </Select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Batch</th>
                <th className={th}>Expiry</th>
                <th className={th}>Qty</th>
                <th className={th}>Value</th>
                <th className={th}>Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((batch) => (
                <tr key={batch.id} className="transition hover:bg-emerald-50/40">
                  <td className={td}>
                    <p className="font-bold text-slate-900">{batch.product?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate-500">{batch.product?.packSize}</p>
                  </td>
                  <td className={td}>
                    <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-700">{batch.batchNumber}</span>
                  </td>
                  <td className={td}>
                    {formatDate(batch.expiryDate)}
                    <div className={`text-xs ${batch.expiryDays !== null && batch.expiryDays < 0 ? 'font-semibold text-red-500' : 'text-slate-500'}`}>
                      {batch.expiryDays === null ? '' : batch.expiryDays < 0 ? `${Math.abs(batch.expiryDays)}d overdue` : `${batch.expiryDays}d left`}
                    </div>
                  </td>
                  <td className={`${td} font-extrabold text-slate-900`}>{batch.qty}</td>
                  <td className={td}>{inr(batch.qty * (Number(batch.purchasePrice) || 0))}</td>
                  <td className={td}><Badge tone={healthTone(batch.health)}>{titleCase(batch.health)}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <EmptyState title="No batches" message="Add a batch or adjust filters." />}
      </Card>

      {/* Stock movements */}
      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-extrabold text-slate-900">Recent Stock Movements</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Date</th>
                <th className={th}>Type</th>
                <th className={th}>Product</th>
                <th className={th}>Batch</th>
                <th className={th}>Qty</th>
                <th className={th}>Reason</th>
                <th className={th}>Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.stockMovements.slice(0, 12).map((movement) => {
                const product = state.products.find((item) => item.id === movement.productId)
                const batch = state.batches.find((item) => item.id === movement.batchId)
                return (
                  <tr key={movement.id} className="transition hover:bg-emerald-50/40">
                    <td className={td}>{formatDateTime(movement.date)}</td>
                    <td className={td}><Badge tone={movement.type === 'in' ? 'green' : movement.type === 'out' ? 'red' : 'amber'}>{titleCase(movement.type)}</Badge></td>
                    <td className={`${td} font-semibold text-slate-900`}>{product?.name || 'Unknown'}</td>
                    <td className={td}>
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-700">{batch?.batchNumber || movement.batchId}</span>
                    </td>
                    <td className={`${td} font-bold`}>{movement.quantity}</td>
                    <td className={`${td} max-w-64 truncate`}>{movement.reason}</td>
                    <td className={`${td} font-mono text-xs`}>{movement.reference}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

const MiniStat = ({ label, value, tone }) => (
  <div className={`flex items-center justify-between rounded-2xl border px-5 py-4 ${tone === 'red' ? 'border-red-100 bg-red-50/70' : 'border-amber-100 bg-amber-50/70'}`}>
    <p className="text-sm font-semibold text-slate-600">{label}</p>
    <p className={`text-2xl font-extrabold ${tone === 'red' ? 'text-red-600' : 'text-amber-600'}`}>{value}</p>
  </div>
)