import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, PackagePlus } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, EmptyState, Avatar } from '../components/common/ui'
import { formatDate, titleCase } from '../utils/format'
import { daysToExpiry, sellableQuantity } from '../utils/inventory'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const statLabel = 'text-[11px] font-semibold text-slate-500'

export default function ExpiringMedicines() {
  const { state } = useShop()
  const threshold = state.settings.operations.expiryAlertThresholdDays

  const rows = useMemo(() => state.batches.map((batch) => {
    const product = state.products.find((item) => item.id === batch.productId)
    const days = daysToExpiry(batch)
    return { ...batch, product, days, qty: sellableQuantity(batch) }
  }).filter((batch) => batch.days !== null && batch.days <= threshold && batch.qty > 0)
    .sort((a, b) => a.days - b.days), [state.batches, state.products, threshold])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiring Medicines"
        subtitle={`Sellable batches expiring within ${threshold} days. FEFO should be used for dispatch.`}
        actions={<Link to="/inventory/batches" className={primaryBtn}><PackagePlus size={17} /> Add Batch</Link>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((batch) => {
          const urgent = batch.days <= 30
          return (
            <Card
              key={batch.id}
              className={`relative overflow-hidden rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
                urgent ? 'border-red-200 hover:shadow-red-900/5' : 'border-slate-200/70 hover:shadow-amber-900/5'
              }`}
            >
              {/* Urgency accent */}
              <div className={`absolute inset-x-0 top-0 h-1 ${urgent ? 'bg-red-400' : 'bg-amber-400'}`} />

              <div className="flex items-start gap-4 pt-1">
                <Avatar name={batch.product?.name || 'Product'} image={batch.product?.image} className="h-14 w-14 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-extrabold text-slate-900">{batch.product?.name || 'Unknown product'}</h3>
                    <Badge tone={batch.days < 0 ? 'red' : batch.days <= 30 ? 'red' : 'amber'}>{batch.days < 0 ? 'Expired' : `${batch.days} days`}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Batch {batch.batchNumber} · {batch.purchaseRef || 'Local stock'}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className={statLabel}>Qty</p>
                  <p className="mt-0.5 text-lg font-extrabold text-slate-900">{batch.qty}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className={statLabel}>Expiry</p>
                  <p className={`mt-1 text-sm font-bold ${urgent ? 'text-red-600' : 'text-slate-900'}`}>{formatDate(batch.expiryDate)}</p>
                </div>
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                  <p className={statLabel}>Mfg</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">{formatDate(batch.mfgDate)}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                <CalendarClock size={15} className={urgent ? 'text-red-500' : 'text-amber-500'} />
                {titleCase(batch.health || 'near expiry')}
              </div>
            </Card>
          )
        })}
      </div>

      {!rows.length && <EmptyState title="No expiring stock" message="No sellable batches are inside the expiry alert window." />}
    </div>
  )
}