import { Link, useNavigate, useParams } from 'react-router-dom'
import { Edit3, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar, ConfirmDialog } from '../components/common/ui'
import { formatDate, inr, statusTone, titleCase } from '../utils/format'
import { batchHealth, daysToExpiry, healthTone, productStock, sellableQuantity } from '../utils/inventory'
import { useState } from 'react'

// Shared styling
const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm transition focus:outline-none focus-visible:ring-4'
const primaryBtn = `${btnBase} bg-emerald-600 font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:ring-emerald-500/30`
const secondaryBtn = `${btnBase} border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-300/40`
const dangerBtn = `${btnBase} border border-red-100 bg-red-50 font-semibold text-red-600 hover:bg-red-100 focus-visible:ring-red-300/40`
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, deleteProduct, toggleProductStatus } = useShop()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const product = state.products.find((item) => item.id === id)
  const batches = state.batches.filter((batch) => batch.productId === id)
  const category = state.categories.find((item) => item.id === product?.categoryId)

  if (!product) {
    return (
      <Card className={`${cardClass} text-center`}>
        <p className="font-bold text-slate-700">Product not found.</p>
        <Link to="/products" className={`${primaryBtn} mt-4`}>Back to products</Link>
      </Card>
    )
  }

  const stock = productStock(state.batches, product.id)
  const value = batches.reduce((sum, batch) => sum + sellableQuantity(batch) * (Number(batch.purchasePrice) || 0), 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        subtitle={`${category?.name || 'Uncategorized'} · ${product.packSize || 'Medicine'}`}
        actions={
          <>
            <Link to={`/products/${product.id}/edit`} className={secondaryBtn}><Edit3 size={16} /> Edit</Link>
            <button type="button" className={secondaryBtn} onClick={() => { toggleProductStatus(product.id); toast.success('Status updated.') }}>{product.status === 'active' ? 'Deactivate' : 'Activate'}</button>
            <button type="button" className={dangerBtn} onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Delete</button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        {/* Product info */}
        <Card className={`${cardClass} h-fit`}>
          <div className="flex items-start gap-4">
            <Avatar name={product.name} image={product.image} className="h-20 w-20 shrink-0 rounded-3xl text-2xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <Badge tone={statusTone(product.status)}>{titleCase(product.status)}</Badge>
                {product.prescriptionRequired ? <Badge tone="amber">Prescription required</Badge> : <Badge tone="green">OTC</Badge>}
                {product.featured && <Badge tone="violet">Featured</Badge>}
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{product.description}</p>
              {(product.images?.length > 1 || (product.image && product.images?.length !== 1)) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {(product.images?.length ? product.images : [product.image]).filter(Boolean).map((image, index) => (
                    <img key={`${image}-${index}`} src={image} alt={`${product.name} ${index + 1}`} className="h-16 w-16 rounded-xl border border-slate-200 object-cover shadow-sm" />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Highlights */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <p className="text-xs font-semibold text-emerald-700">Sellable stock</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{stock}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Stock value</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{inr(value)}</p>
            </div>
          </div>

          {/* Details */}
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <Info label="Manufacturer" value={product.manufacturer} />
            <Info label="Composition" value={product.composition} />
            <Info label="Pack Size" value={product.packSize} />
            <Info label="MRP / Selling" value={`${inr(product.mrp)} / ${inr(product.sellingPrice)}`} />
            <Info label="GST" value={`${product.gstRate}%`} />
            <Info label="Schedule" value={product.schedule} />
          </div>
        </Card>

        {/* Batches */}
        <Card className={`${cardClass} h-fit overflow-hidden !p-0`}>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">Batch Inventory</h3>
            <Link to="/inventory/batches" className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline">Manage batches</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="border-b border-slate-200 bg-slate-50/80">
                <tr>
                  <th className={th}>Batch</th>
                  <th className={th}>Manufactured</th>
                  <th className={th}>Expiry</th>
                  <th className={th}>Qty</th>
                  <th className={th}>Cost</th>
                  <th className={th}>MRP</th>
                  <th className={th}>Reference</th>
                  <th className={th}>Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((batch) => {
                  const health = batchHealth(batch, state.settings.operations.lowStockThreshold, state.settings.operations.expiryAlertThresholdDays)
                  return (
                    <tr key={batch.id} className="transition hover:bg-emerald-50/40">
                      <td className={td}>
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-700">{batch.batchNumber}</span>
                      </td>
                      <td className={td}>{formatDate(batch.mfgDate)}</td>
                      <td className={td}>{formatDate(batch.expiryDate)}<div className="text-xs text-slate-500">{daysToExpiry(batch) ?? '—'} days</div></td>
                      <td className={`${td} font-extrabold text-slate-900`}>{sellableQuantity(batch)}</td>
                      <td className={td}>{inr(batch.purchasePrice)}</td>
                      <td className={td}>{inr(batch.mrp)}</td>
                      <td className={`${td} font-mono text-xs`}>{batch.purchaseRef || '—'}</td>
                      <td className={td}><Badge tone={healthTone(health)}>{titleCase(health)}</Badge></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {!batches.length && <div className="p-8 text-center text-sm text-slate-500">No batches found for this product.</div>}
        </Card>
      </div>

      <ConfirmDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => { deleteProduct(product.id); toast.success('Product deleted.'); navigate('/products') }} title="Delete product" message={`Delete ${product.name} and all batch records?`} />
    </div>
  )
}

const Info = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
    <p className="text-[11px] font-semibold text-slate-400">{label}</p>
    <p className="mt-1 font-bold text-slate-800">{value || '—'}</p>
  </div>
)