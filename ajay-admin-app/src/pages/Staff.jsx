import { useState } from 'react'
import { Edit3, Plus, ShieldCheck, Trash2, UserCog } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar, Modal, Field, Input, Select, ConfirmDialog, EmptyState } from '../components/common/ui'
import { staffRoles } from '../utils/constants'
import { statusTone, titleCase } from '../utils/format'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardBtn =
  'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'

const permissionLabels = [
  ['products', 'Products'],
  ['orders', 'Orders'],
  ['inventory', 'Inventory'],
  ['reports', 'Reports'],
  ['settings', 'Settings'],
  ['staff', 'Staff'],
]

const empty = { name: '', mobile: '', email: '', designation: '', password: '', role: 'sales', status: 'active', permissions: { products: false, orders: true, inventory: false, reports: false, settings: false, staff: false } }

export default function Staff() {
  const { state, saveStaff, deleteStaff } = useShop()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState(empty)

  const openAdd = () => { setEditing(null); setForm(empty); setOpen(true) }
  const openEdit = (member) => { setEditing(member); setForm({ ...empty, ...member, permissions: { ...empty.permissions, ...(member.permissions || {}) } }); setOpen(true) }

  const save = async (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.mobile.trim()) return toast.error('Name and mobile are required.')
    if (!editing && (!form.password || form.password.length < 8)) return toast.error('Password must be at least 8 characters.')
    const result = await saveStaff({ ...form, id: editing?.id })
    if (!result.ok) return toast.error(result.error)
    toast.success(editing ? 'Staff member updated.' : 'Staff member added.')
    setOpen(false)
  }

  const confirmDelete = async () => {
    const result = await deleteStaff(deleteTarget.id)
    if (result.ok) toast.success('Staff member removed.')
    else toast.error(result.error)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        subtitle="Manage team accounts, roles and permission flags."
        actions={<button type="button" className={primaryBtn} onClick={openAdd}><Plus size={17} /> Add Staff</button>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {state.staff.map((member) => (
          <Card
            key={member.id}
            className={`rounded-3xl border border-slate-200/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5 ${
              member.status === 'active' ? '' : 'opacity-80'
            }`}
          >
            <div className="flex items-start gap-4">
              <Avatar name={member.name} className="h-14 w-14 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-base font-extrabold text-slate-900">{member.name}</h3>
                  <Badge tone={statusTone(member.status)}>{titleCase(member.status)}</Badge>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-600">{member.designation}</p>
                <p className="truncate text-xs text-slate-400">{member.mobile} · {member.email}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="blue">{titleCase(member.role)}</Badge>
              {Object.entries(member.permissions || {}).filter(([, value]) => value).slice(0, 3).map(([key]) => <Badge key={key} tone="slate">{titleCase(key)}</Badge>)}
            </div>

            <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => openEdit(member)} className={cardBtn}><Edit3 size={15} /> Edit</button>
              <button
                type="button"
                onClick={() => setDeleteTarget(member)}
                aria-label={`Remove ${member.name}`}
                title="Remove"
                className="rounded-xl bg-red-50 px-3 py-2 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </Card>
        ))}
      </div>
      {!state.staff.length && <EmptyState title="No staff" message="Add team members to prepare role management." icon={UserCog} />}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Staff' : 'Add Staff'} wide>
        <form onSubmit={save} className="grid gap-4 md:grid-cols-2">
          <Field label="Staff name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Mobile *"><Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Password"><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editing ? 'Leave blank to keep current' : 'Min 8 characters'} /></Field>
          <Field label="Designation"><Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></Field>
          <Field label="Role"><Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{staffRoles.map((role) => <option key={role} value={role}>{titleCase(role)}</option>)}</Select></Field>
          <Field label="Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></Select></Field>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 md:col-span-2">
            <div className="mb-3 flex items-center gap-2 font-extrabold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600"><ShieldCheck size={17} /></span>
              Role permissions preview
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {permissionLabels.map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-300">
                  <input
                    type="checkbox"
                    checked={Boolean(form.permissions[key])}
                    onChange={(e) => setForm({ ...form, permissions: { ...form.permissions, [key]: e.target.checked } })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  /> {label}
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">Permissions are saved with the staff account for backend authorization.</p>
          </div>

          <div className="flex justify-end gap-2 md:col-span-2">
            <button type="button" className={secondaryBtn} onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className={primaryBtn}>{editing ? 'Update' : 'Add'} Staff</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} title="Remove staff" message={`Remove ${deleteTarget?.name} from the staff list?`} />
    </div>
  )
}