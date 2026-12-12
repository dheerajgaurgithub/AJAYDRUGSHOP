import { useMemo, useState } from 'react'
import { Edit3, FolderTree, Plus, Trash2, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Modal, Field, Input, Textarea, Select, ConfirmDialog, EmptyState, Avatar } from '../components/common/ui'
import { titleCase } from '../utils/format'
import { uploadImage } from '../services/uploads'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const cardBtn =
  'inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'

export default function Categories() {
  const { state, addCategory, updateCategory, deleteCategory, toggleCategoryStatus } = useShop()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', image: '', status: 'active', order: 1 })

  const rows = useMemo(() => [...state.categories].sort((a, b) => (a.order || 0) - (b.order || 0)), [state.categories])
  const productCounts = useMemo(() => state.products.reduce((acc, product) => ({ ...acc, [product.categoryId]: (acc[product.categoryId] || 0) + 1 }), {}), [state.products])

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', description: '', image: '', status: 'active', order: rows.length + 1 })
    setOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setForm({ name: category.name, description: category.description, image: category.image, status: category.status, order: category.order })
    setOpen(true)
  }

  const save = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) return toast.error('Category name is required.')
    if (editing) {
      const result = await updateCategory(editing.id, form)
      if (!result.ok) return toast.error(result.error)
    } else {
      const created = await addCategory(form)
      if (!created) return toast.error('Could not add category.')
    }
    toast.success(editing ? 'Category updated.' : 'Category added.')
    setOpen(false)
  }

  const confirmDelete = async () => {
    const result = await deleteCategory(deleteTarget.id)
    if (result.ok) toast.success('Category deleted.')
    else toast.error(result.error)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        subtitle="Organize the customer catalogue and control display order."
        actions={<button type="button" className={primaryBtn} onClick={openAdd}><Plus size={17} /> Add Category</button>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((category) => (
          <Card
            key={category.id}
            className={`rounded-3xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-900/5 ${
              category.status === 'active' ? 'border-slate-200/70 hover:border-emerald-200' : 'border-slate-200/70 opacity-80'
            }`}
          >
            <div className="flex items-start gap-4">
              <Avatar name={category.name} image={category.image} className="h-14 w-14 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-base font-extrabold text-slate-900">{category.name}</h3>
                  <Badge tone={category.status === 'active' ? 'green' : 'red'}>{titleCase(category.status)}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{category.description || 'No description'}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">{productCounts[category.id] || 0} medicines</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1">Order {category.order}</span>
            </div>

            <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => openEdit(category)} className={cardBtn}><Edit3 size={15} /> Edit</button>
              <button type="button" onClick={() => toggleCategoryStatus(category.id)} className={cardBtn}>{category.status === 'active' ? 'Deactivate' : 'Activate'}</button>
              <button
                type="button"
                onClick={() => setDeleteTarget(category)}
                aria-label={`Delete ${category.name}`}
                className="rounded-xl bg-red-50 px-3 py-2 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {!rows.length && (
        <EmptyState
          title="No categories"
          message="Add your first medicine category."
          action={<button type="button" className={primaryBtn} onClick={openAdd}><FolderTree size={16} /> Add Category</button>}
        />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={save} className="space-y-4">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <Avatar name={form.name || 'Category'} image={form.image} className="h-16 w-16 rounded-2xl" />
            <Field label="Category image" className="flex-1">
              <label className={`${secondaryBtn} w-full cursor-pointer`}><Upload size={15} /> Upload<input type="file" accept="image/*" className="hidden" onChange={async (event) => {
                const file = event.target.files?.[0]
                if (!file) return
                try {
                  const url = await uploadImage(file)
                  setForm((prev) => ({ ...prev, image: url }))
                } catch (error) {
                  toast.error(error?.message || 'Image upload failed.')
                }
                event.target.value = ''
              }} /></label>
            </Field>
          </div>
          <Field label="Name *"><Input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} /></Field>
          <Field label="Description"><Textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Display order"><Input type="number" min="1" value={form.order} onChange={(event) => setForm((prev) => ({ ...prev, order: Number(event.target.value) }))} /></Field>
            <Field label="Status">
              <Select value={form.status} onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </Select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={secondaryBtn} onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className={primaryBtn}>{editing ? 'Update' : 'Add'} Category</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} title="Delete category" message={`Delete ${deleteTarget?.name}? Categories with products cannot be deleted.`} />
    </div>
  )
}