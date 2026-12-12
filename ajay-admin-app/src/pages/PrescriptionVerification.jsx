import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileCheck, FileText, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Modal, Field, Textarea, Select, EmptyState, Avatar, SearchInput } from '../components/common/ui'
import { formatDateTime, statusTone, titleCase } from '../utils/format'
import { prescriptionStatuses } from '../utils/constants'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const metaLabel = 'block text-[11px] font-semibold text-slate-400'

export default function PrescriptionVerification() {
  const { state, updatePrescriptionStatus } = useShop()
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')
  const [actionStatus, setActionStatus] = useState('verified')

  const rows = useMemo(() => {
    let list = [...state.prescriptions].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    if (statusFilter !== 'all') list = list.filter((item) => item.status === statusFilter)
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((item) => [item.id, item.orderId, item.customerName, item.documentName].join(' ').toLowerCase().includes(term))
    }
    return list
  }, [state.prescriptions, statusFilter, search])

  const openReview = (prescription) => {
    setSelected(prescription)
    setNotes(prescription.reviewerNotes || '')
    setActionStatus(prescription.status === 'verified' ? 'verified' : 'under_review')
  }

  const submitReview = async () => {
    const result = await updatePrescriptionStatus(selected.id, actionStatus, notes)
    if (result.ok) {
      toast.success(`${selected.id} marked as ${titleCase(actionStatus)}.`)
      setSelected(null)
    } else toast.error(result.error)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Prescription Verification" subtitle="Pharmacist review queue for prescription-only medicines." />

      <Card className={`${cardClass} !p-4`}>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr]">
          <SearchInput value={search} onChange={setSearch} placeholder="Search prescription, order, customer..." />
          <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            {prescriptionStatuses.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
          </Select>
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        {rows.map((prescription) => {
          const order = state.orders.find((item) => item.id === prescription.orderId)
          return (
            <Card
              key={prescription.id}
              className={`${cardClass} transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-600/20">
                  <FileText size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-slate-900">{prescription.id}</h3>
                      <p className="truncate text-xs text-slate-500">{prescription.documentName}</p>
                    </div>
                    <Badge tone={statusTone(prescription.status)}>{titleCase(prescription.status)}</Badge>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3 text-sm text-slate-700">
                    <p>
                      <span className={metaLabel}>Order</span>
                      <Link className="font-bold text-emerald-700 hover:underline" to={`/orders/${prescription.orderId}`}>{prescription.orderId}</Link>
                    </p>
                    <p><span className={metaLabel}>Customer</span>{prescription.customerName}</p>
                    <p><span className={metaLabel}>Uploaded</span>{formatDateTime(prescription.uploadedAt)}</p>
                    <p><span className={metaLabel}>Items</span>{order?.items.length || 0}</p>
                  </div>

                  {prescription.reviewerNotes && (
                    <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50/70 p-2.5 text-xs text-slate-600">{prescription.reviewerNotes}</p>
                  )}

                  <button type="button" onClick={() => openReview(prescription)} className={`${primaryBtn} mt-4 w-full !py-2.5`}>
                    <FileCheck size={16} /> Review Prescription
                  </button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      {!rows.length && <EmptyState title="No prescriptions" message="Prescription uploads will appear here for review." />}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={`Review ${selected?.id || ''}`} wide>
        {selected && (
          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-6 text-center">
                <div>
                  <FileText size={54} className="mx-auto text-emerald-500" />
                  <p className="mt-3 font-extrabold text-slate-800">{selected.previewLabel}</p>
                  <p className="mt-1 text-xs text-slate-500">{selected.documentName}</p>
                  <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-2 text-xs font-semibold text-amber-700">
                    This is a preview only. Do not treat it as a verified medical document.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <Avatar name={selected.customerName} className="h-10 w-10 rounded-xl" />
                <div>
                  <p className="text-sm font-bold text-slate-900">{selected.customerName}</p>
                  <p className="text-xs text-slate-500">Linked order {selected.orderId}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 p-4">
                <h4 className="font-extrabold text-slate-900">Prescription-only items</h4>
                <div className="mt-3 space-y-2">
                  {(state.orders.find((order) => order.id === selected.orderId)?.items || []).map((item, index) => {
                    const product = state.products.find((entry) => entry.id === item.productId)
                    return (
                      <div key={index} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        <span>{item.name || product?.name}</span>
                        <Badge tone={product?.prescriptionRequired ? 'amber' : 'green'}>{product?.prescriptionRequired ? 'Rx' : 'OTC'}</Badge>
                      </div>
                    )
                  })}
                </div>
              </div>

              <Field label="Review decision">
                <Select value={actionStatus} onChange={(event) => setActionStatus(event.target.value)}>
                  {prescriptionStatuses.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}
                </Select>
              </Field>
              <Field label="Reviewer notes"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Reason, clarification requested, or verification notes" /></Field>

              <div className="flex items-start gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs leading-5 text-emerald-900">
                <ShieldAlert size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                <p>Approving a prescription records the review decision. Production review must follow applicable pharmacy regulations.</p>
              </div>

              <div className="flex gap-2">
                <button type="button" className={`${secondaryBtn} flex-1`} onClick={() => setSelected(null)}>Close</button>
                <button type="button" className={`${primaryBtn} flex-1`} onClick={submitReview}>Save review</button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}