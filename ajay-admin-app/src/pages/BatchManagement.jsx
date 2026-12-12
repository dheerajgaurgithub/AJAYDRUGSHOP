import { useMemo, useState } from 'react'
import { Edit3, Info, PackagePlus, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Modal, Field, Input, Select, EmptyState } from '../components/common/ui'
import { formatDate, inr, titleCase } from '../utils/format'
import { batchHealth, daysToExpiry, healthTone, sellableQuantity } from '../utils/inventory'

const emptyBatch = { productId: '', batchNumber: '', manufacturer: '', mfgDate: '', expiryDate: '', purchasePrice: '', mrp: '', quantity: '', minStock: 20, purchaseRef: '' }

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function BatchManagement() {
  const { state, addBatch, updateBatch, adjustBatch } = useShop()
  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [adjustTarget, setAdjustTarget] = useState(null)
  const [form, setForm] = useState(emptyBatch)
  const [editForm, setEditForm] = useState({})
  const [adjustForm, setAdjustForm] = useState({ delta: '', reason: 'Manual stock adjustment' })
  const lowThreshold = state.settings.operations.lowStockThreshold
  const expiryThreshold = state.settings.operations.expiryAlertThresholdDays

  const rows = useMemo(() => state.batches.map((batch) => {
    const product = state.products.find((item) => item.id === batch.productId)
    return { ...batch, product, health: batchHealth(batch, lowThreshold, expiryThreshold), qty: sellableQuantity(batch), expiryDays: daysToExpiry(batch) }
  }).sort((a, b) => String(a.expiryDate).localeCompare(String(b.expiryDate))), [state.batches, state.products, lowThreshold, expiryThreshold])

  const openAdd = () => { setForm(emptyBatch); setAddOpen(true) }
  const openEdit = (batch) => { setEditTarget(batch); setEditForm({ batchNumber: batch.batchNumber, manufacturer: batch.manufacturer, mfgDate: batch.mfgDate, expiryDate: batch.expiryDate, purchasePrice: batch.purchasePrice, mrp: batch.mrp, minStock: batch.minStock, purchaseRef: batch.purchaseRef }); }
  const openAdjust = (batch) => { setAdjustTarget(batch); setAdjustForm({ delta: '', reason: 'Manual stock adjustment' }) }

  const saveBatch = (event) => {
    event.preventDefault()
    if (!form.productId || !form.batchNumber || !form.expiryDate) return toast.error('Product, batch number and expiry date are required.')
    addBatch(form)
    toast.success('Batch added.')
    setAddOpen(false)
  }

  const saveEdit = (event) => {
    event.preventDefault()
    updateBatch(editTarget.id, editForm)
    toast.success('Batch updated.')
    setEditTarget(null)
  }

  const saveAdjust = (event) => {
    event.preventDefault()
    const delta = Number(adjustForm.delta)
    if (!delta) return toast.error('Enter a non-zero adjustment.')
    adjustBatch(adjustTarget.id, delta, adjustForm.reason)
    toast.success('Stock adjustment recorded.')
    setAdjustTarget(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Management"
        subtitle="FEFO-ready batch tracking with expiry, cost and movement controls."
        actions={<button type="button" className={primaryBtn} onClick={openAdd}><PackagePlus size={17} /> Add Batch</button>}
      />

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm text-emerald-900">
        <Info size={18} className="mt-0.5 shrink-0 text-emerald-600" />
        <p>
          Recommended picking principle: <strong>FEFO — First Expiry, First Out</strong>. Expired batches are excluded from saleable stock.
        </p>
      </div>

      <Card className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white !p-0 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Batch</th>
                <th className={th}>Mfg</th>
                <th className={th}>Expiry</th>
                <th className={th}>Received</th>
                <th className={th}>Remaining</th>
                <th className={th}>Cost</th>
                <th className={th}>MRP</th>
                <th className={th}>Health</th>
                <th className={`${th} text-right`}>Actions</th>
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
                  <td className={td}>{formatDate(batch.mfgDate)}</td>
                  <td className={td}>
                    {formatDate(batch.expiryDate)}
                    <div className={`text-xs ${batch.expiryDays !== null && batch.expiryDays < 0 ? 'font-semibold text-red-500' : 'text-slate-500'}`}>
                      {batch.expiryDays === null ? '' : batch.expiryDays < 0 ? `${Math.abs(batch.expiryDays)}d overdue` : `${batch.expiryDays}d left`}
                    </div>
                  </td>
                  <td className={td}>{batch.receivedQuantity ?? batch.quantity}</td>
                  <td className={`${td} text-base font-extrabold text-slate-900`}>{batch.qty}</td>
                  <td className={td}>{inr(batch.purchasePrice)}</td>
                  <td className={td}>{inr(batch.mrp)}</td>
                  <td className={td}><Badge tone={healthTone(batch.health)}>{titleCase(batch.health)}</Badge></td>
                  <td className={td}>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(batch)}
                        title="Edit batch"
                        aria-label="Edit batch"
                        className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openAdjust(batch)}
                        title="Adjust stock"
                        aria-label="Adjust stock"
                        className="rounded-xl bg-amber-50 p-2 text-amber-600 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <SlidersHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && <EmptyState title="No batches" message="Add a batch to start batch-wise inventory tracking." />}
      </Card>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Batch" wide>
        <form onSubmit={saveBatch} className="grid gap-4 md:grid-cols-3">
          <Field label="Product *"><Select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}><option value="">Select product</option>{state.products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</Select></Field>
          <Field label="Batch Number *"><Input value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} /></Field>
          <Field label="Manufacturer"><Input value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} /></Field>
          <Field label="Manufacturing Date"><Input type="date" value={form.mfgDate} onChange={(e) => setForm({ ...form, mfgDate: e.target.value })} /></Field>
          <Field label="Expiry Date *"><Input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></Field>
          <Field label="Quantity"><Input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></Field>
          <Field label="Purchase Price"><Input type="number" min="0" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} /></Field>
          <Field label="MRP"><Input type="number" min="0" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} /></Field>
          <Field label="Min Stock"><Input type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></Field>
          <Field label="Stock Reference"><Input value={form.purchaseRef} onChange={(e) => setForm({ ...form, purchaseRef: e.target.value })} /></Field>
          <div className="flex items-end"><button type="submit" className={`${primaryBtn} w-full`}>Add Batch</button></div>
        </form>
      </Modal>

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title={`Edit ${editTarget?.batchNumber || 'Batch'}`}>
        <form onSubmit={saveEdit} className="grid gap-4 md:grid-cols-2">
          <Field label="Batch Number"><Input value={editForm.batchNumber || ''} onChange={(e) => setEditForm({ ...editForm, batchNumber: e.target.value })} /></Field>
          <Field label="Manufacturer"><Input value={editForm.manufacturer || ''} onChange={(e) => setEditForm({ ...editForm, manufacturer: e.target.value })} /></Field>
          <Field label="Manufacturing Date"><Input type="date" value={editForm.mfgDate || ''} onChange={(e) => setEditForm({ ...editForm, mfgDate: e.target.value })} /></Field>
          <Field label="Expiry Date"><Input type="date" value={editForm.expiryDate || ''} onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })} /></Field>
          <Field label="Cost Price"><Input type="number" min="0" value={editForm.purchasePrice || ''} onChange={(e) => setEditForm({ ...editForm, purchasePrice: e.target.value })} /></Field>
          <Field label="MRP"><Input type="number" min="0" value={editForm.mrp || ''} onChange={(e) => setEditForm({ ...editForm, mrp: e.target.value })} /></Field>
          <Field label="Min Stock"><Input type="number" min="0" value={editForm.minStock || ''} onChange={(e) => setEditForm({ ...editForm, minStock: e.target.value })} /></Field>
          <Field label="Stock Reference"><Input value={editForm.purchaseRef || ''} onChange={(e) => setEditForm({ ...editForm, purchaseRef: e.target.value })} /></Field>
          <div className="flex items-end gap-2 md:col-span-2">
            <button type="button" className={secondaryBtn} onClick={() => setEditTarget(null)}>Cancel</button>
            <button type="submit" className={`${primaryBtn} flex-1`}>Save Changes</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(adjustTarget)} onClose={() => setAdjustTarget(null)} title={`Adjust ${adjustTarget?.batchNumber || 'Batch'}`}>
        <form onSubmit={saveAdjust} className="space-y-4">
          <div className="space-y-1 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm text-slate-700">
            <p><strong className="text-slate-900">Current sellable qty:</strong> {adjustTarget ? sellableQuantity(adjustTarget) : 0}</p>
            <p><strong className="text-slate-900">Product:</strong> {adjustTarget?.product?.name || adjustTarget?.productId}</p>
          </div>
          <Field label="Adjustment quantity (+/-)"><Input type="number" value={adjustForm.delta} onChange={(e) => setAdjustForm({ ...adjustForm, delta: e.target.value })} placeholder="e.g. 10 or -5" /></Field>
          <Field label="Reason"><Input value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryBtn} onClick={() => setAdjustTarget(null)}>Cancel</button>
            <button type="submit" className={primaryBtn}>Record Adjustment</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}