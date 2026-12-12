import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Select, Modal, Field, Textarea, EmptyState } from '../components/common/ui'
import { formatDateTime, statusTone, titleCase } from '../utils/format'
import { returnStatuses } from '../utils/constants'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const outlineGreenBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const metaLabel = 'block text-[11px] font-semibold text-slate-400'

export default function Returns() {
  const { state, updateReturnStatus, restockReturn } = useShop()
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')
  const [nextStatus, setNextStatus] = useState('under_review')

  const rows = useMemo(() => {
    let list = [...state.returns].sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate))
    if (statusFilter !== 'all') list = list.filter((item) => item.status === statusFilter)
    return list
  }, [state.returns, statusFilter])

  const open = (record) => {
    setSelected(record)
    setNotes(record.resolutionNotes || '')
    const index = returnStatuses.indexOf(record.status)
    setNextStatus(returnStatuses[Math.min(index + 1, returnStatuses.length - 1)] || 'completed')
  }

  const saveStatus = async () => {
    const result = await updateReturnStatus(selected.id, nextStatus, notes)
    if (result.ok) {
      toast.success(`${selected.id} updated.`)
      setSelected(null)
    } else toast.error(result.error)
  }

  const restock = async (record) => {
    const result = await restockReturn(record.id)
    if (result.ok) toast.success('Returned stock added after quality check.')
    else toast.error(result.error)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Returns & Refunds" subtitle="Review return requests safely before any stock is made saleable again." />

      <Card className={`${cardClass} max-w-md !p-4`}>
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All return statuses</option>
          {returnStatuses.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
        </Select>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        {rows.map((record) => (
          <Card
            key={record.id}
            className={`${cardClass} transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5`}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-600/20">
                <RotateCcw size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-slate-900">{record.id}</h3>
                    <p className="text-xs text-slate-500">{record.productName} · Qty {record.quantity}</p>
                  </div>
                  <Badge tone={statusTone(record.status)}>{titleCase(record.status)}</Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 text-sm text-slate-700">
                  <p>
                    <span className={metaLabel}>Order</span>
                    <Link className="font-bold text-emerald-700 hover:underline" to={`/orders/${record.orderId}`}>{record.orderId}</Link>
                  </p>
                  <p><span className={metaLabel}>Customer</span>{record.customerName}</p>
                  <p><span className={metaLabel}>Requested</span>{formatDateTime(record.requestDate)}</p>
                  <p><span className={metaLabel}>Refund</span>{titleCase(record.refundStatus)}</p>
                </div>

                <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50/70 p-2.5 text-xs text-slate-600">
                  <span className="font-semibold text-amber-700">Reason:</span> {record.reason}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => open(record)} className={`${primaryBtn} flex-1 !py-2 text-xs`}>Update status</button>
                  {record.status === 'completed' && !record.restocked && (
                    <button type="button" onClick={() => restock(record)} className={`${outlineGreenBtn} flex-1`}>
                      <ShieldCheck size={15} /> Approve restock
                    </button>
                  )}
                  {record.restocked && <Badge tone="green">Restocked</Badge>}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {!rows.length && <EmptyState title="No returns" message="Return requests will appear here." />}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Update ${selected?.id || ''}`}>
        {selected && (
          <div className="space-y-4">
            <div className="space-y-1 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-700">
              <p><strong className="text-slate-900">Product:</strong> {selected.productName}</p>
              <p><strong className="text-slate-900">Order:</strong> {selected.orderId}</p>
              <p><strong className="text-slate-900">Reason:</strong> {selected.reason}</p>
            </div>
            <Field label="Return status">
              <Select value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>
                {returnStatuses.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
              </Select>
            </Field>
            <Field label="Resolution notes"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} /></Field>
            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              Returned medicines are not automatically restocked. Use “Approve restock” only after packaging, safety and legal checks.
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className={secondaryBtn} onClick={() => setSelected(null)}>Cancel</button>
              <button type="button" className={primaryBtn} onClick={saveStatus}>Save status</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}