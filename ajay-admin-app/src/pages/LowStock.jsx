import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, PackagePlus } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, EmptyState, Avatar } from '../components/common/ui'
import { formatDate, titleCase } from '../utils/format'
import { batchHealth, daysToExpiry, sellableQuantity } from '../utils/inventory'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const statLabel = 'text-[11px] font-semibold text-slate-500'

export default function LowStock() {
  const { state } = useShop()
  const threshold = state.settings.operations.lowStockThreshold
  const expiryThreshold = state.settings.operations.expiryAlertThresholdDays

  const rows = useMemo(() => state.batches.map((batch) => {
    const product = state.products.find((item) => item.id === batch.productId)
    const qty = sellableQuantity(batch)
    const health = batchHealth(batch, threshold, expiryThreshold)
    return { ...batch, product, qty, health, expiryDays: daysToExpiry(batch) }
  }).filter((batch) => ['low-stock', 'out-of-stock'].includes(batch.health) || (batch.qty > 0 && batch.qty <= (batch.minStock || threshold)))
    .sort((a, b) => a.qty - b.qty), [state.batches, state.products, threshold, expiryThreshold])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Low Stock"
        subtitle={`Batches at or below the configured threshold of ${threshold} units.`}
        actions={<Link to="/inventory/batches" className={primaryBtn}><PackagePlus size={17} /> Add Batch</Link>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((batch) => {
          const out = batch.qty <= 0
          return (
            <Card
              key={batch.id}
              className={`relative overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                out ? 'border-red-200 hover:shadow-red-900/5' : 'border-slate-200/70 hover:shadow-amber-900/5'
              }`}
            >
              {/* Severity accent */}
              <div className={`absolute inset-x-0 top-0 h-1 ${out ? 'bg-red-400' : 'bg-amber-400'}`} />

              <div className="flex items-start gap-4 pt-1">
                <Avatar name={batch.product?.name || 'Product'} image={batch.product?.image} className="h-14 w-14 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-extrabold text-slate-900">{batch.product?.name || 'Unknown product'}</h3>
                    <Badge tone={batch.qty <= 0 ? 'red' : 'amber'}>{batch.qty <= 0 ? 'Out of stock' : titleCase(batch.health)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Batch {batch.batchNumber} · Min stock {batch.minStock || threshold}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className={`rounded-2xl border p-3 ${out ? 'border-red-100 bg-red-50/70' : 'border-amber-100 bg-amber-50/70'}`}>
                  <p className={statLabel}>Available</p>
                  <p className={`mt-0.5 text-lg font-extrabold ${out ? 'text-red-600' : 'text-amber-600'}`}>{batch.qty}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className={statLabel}>Min Level</p>
                  <p className="mt-0.5 text-lg font-extrabold text-slate-900">{batch.minStock || threshold}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className={statLabel}>Expiry</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(batch.expiryDate)}</p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <Link
                  to="/inventory/batches"
                  className="group inline-flex items-center gap-1 text-sm font-bold text-emerald-700 transition hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  Manage batch <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                </Link>
              </div>
            </Card>
          )
        })}
      </div>

      {!rows.length && <EmptyState title="No low-stock items" message="All monitored batches are above the threshold." />}
    </div>
  )
}