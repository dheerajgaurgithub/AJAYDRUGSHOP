import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { uploadImage } from '../../services/uploads'
import { Images, Pill, Star, Upload, X } from 'lucide-react'
import { Field, Input, Select, Textarea, Avatar } from '../common/ui'

const NumberInput = ({ className = '', ...props }) => (
  <Input type="number" inputMode="decimal" className={`no-spinner ${className}`} onWheel={(event) => event.currentTarget.blur()} {...props} />
)

const empty = {
  name: '', manufacturer: '', categoryId: '', type: 'Tablet', packSize: '', sku: '',
  composition: '', description: '', purchasePrice: '', mrp: '', sellingPrice: '', gstRate: 12, discount: 0,
  prescriptionRequired: false, schedule: 'OTC', status: 'active', visible: true, featured: false,
  homepageDisplay: false, tags: '', image: '', images: [],
  batchNumber: '', quantity: '', minStock: 20, expiryDate: '', mfgDate: '', purchaseRef: '',
}

export default function ProductForm({ initialProduct, initialBatch, categories, onSubmit, submitLabel = 'Save Medicine', loading = false }) {
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(initialProduct || {}),
    prescriptionRequired: Boolean(initialProduct?.prescriptionRequired),
    visible: initialProduct?.visible !== false,
    featured: Boolean(initialProduct?.featured),
    homepageDisplay: Boolean(initialProduct?.homepageDisplay),
    tags: Array.isArray(initialProduct?.tags) ? initialProduct.tags.join(', ') : initialProduct?.tags || '',
    purchasePrice: initialProduct?.purchasePrice ?? '',
    mrp: initialProduct?.mrp ?? '',
    sellingPrice: initialProduct?.sellingPrice ?? '',
    gstRate: initialProduct?.gstRate ?? 12,
    discount: initialProduct?.discount ?? 0,
    images: Array.isArray(initialProduct?.images) && initialProduct.images.length
      ? initialProduct.images
      : initialProduct?.image ? [initialProduct.image] : [],
    image: initialProduct?.image || (Array.isArray(initialProduct?.images) ? initialProduct.images[0] : '') || '',
    ...(initialBatch || {}),
    quantity: initialBatch?.quantity ?? '',
    minStock: initialBatch?.minStock ?? 20,
  }))
  const [errors, setErrors] = useState({})

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const skuPreview = useMemo(() => form.sku || `SKU-${form.name ? form.name.replace(/[^a-z0-9]+/gi, '-').toUpperCase().slice(0, 12) : 'NEW'}`, [form.sku, form.name])

  const handleImages = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    for (const file of files) {
      try {
        const url = await uploadImage(file)
        setForm((prev) => {
          const images = [...prev.images, url]
          return { ...prev, images, image: prev.image || url }
        })
      } catch (error) {
        toast.error(error?.message || 'Image upload failed.')
      }
    }
    event.target.value = ''
  }

  const removeImage = (index) => {
    setForm((prev) => {
      const images = prev.images.filter((_, imageIndex) => imageIndex !== index)
      return { ...prev, images, image: images[0] || '' }
    })
  }

  const makePrimary = (index) => {
    setForm((prev) => {
      const images = [...prev.images]
      const [selected] = images.splice(index, 1)
      images.unshift(selected)
      return { ...prev, images, image: selected }
    })
  }

  const submit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Medicine name is required.'
    if (!form.categoryId) nextErrors.categoryId = 'Category is required.'
    if (form.mrp !== '' && Number(form.mrp) < 0) nextErrors.mrp = 'MRP cannot be negative.'
    if (form.sellingPrice !== '' && Number(form.sellingPrice) < 0) nextErrors.sellingPrice = 'Selling price cannot be negative.'
    if (Number(form.quantity) > 0 && !form.expiryDate) nextErrors.expiryDate = 'Expiry date is required when stock is added.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    onSubmit({ ...form, image: form.image || form.images[0] || '', sku: form.sku || skuPreview })
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-sky-200 bg-sky-50/50 p-5">
          <Avatar name={form.name || 'Medicine'} image={form.image} className="h-24 w-24 rounded-3xl text-2xl" />
          <label className="btn btn-secondary w-full cursor-pointer !px-3 !py-2 text-xs">
            <Upload size={15} /> Add pictures
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImages} />
          </label>
          <p className="text-center text-[11px] text-slate-500">First image is the primary catalogue image.</p>
          {form.images.length > 0 && (
            <div className="grid w-full grid-cols-3 gap-2">
              {form.images.map((image, index) => (
                <div key={`${image}-${index}`} className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <img src={image} alt={`${form.name} ${index + 1}`} className="h-full w-full object-cover" />
                  {index === 0 && <span className="absolute left-1 top-1 rounded-md bg-sky-600 px-1.5 py-0.5 text-[9px] font-black text-white">PRIMARY</span>}
                  <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-slate-950/60 p-1 opacity-0 transition group-hover:opacity-100">
                    {index !== 0 && <button type="button" onClick={() => makePrimary(index)} className="rounded-md bg-white/90 p-1 text-sky-700" title="Make primary"><Star size={11} /></button>}
                    <button type="button" onClick={() => removeImage(index)} className="rounded-md bg-white/90 p-1 text-red-600" title="Remove"><X size={11} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!form.images.length && <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white/70 p-4 text-xs font-bold text-slate-400"><Images size={16} /> No product pictures yet</div>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Medicine Name *" error={errors.name}><Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Paracetamol 500mg" /></Field>
          <Field label="Category *" error={errors.categoryId}>
            <Select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              <option value="">Select category</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </Select>
          </Field>
          <Field label="Manufacturer"><Input value={form.manufacturer} onChange={(e) => set('manufacturer', e.target.value)} /></Field>
          <Field label="Product Type"><Input value={form.type} onChange={(e) => set('type', e.target.value)} /></Field>
          <Field label="Pack Size"><Input value={form.packSize} onChange={(e) => set('packSize', e.target.value)} placeholder="Strip of 10" /></Field>
          <Field label="Composition" className="md:col-span-2"><Input value={form.composition} onChange={(e) => set('composition', e.target.value)} /></Field>
          <Field label="Description" className="md:col-span-2"><Textarea value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
        </div>
      </div>

      <Section title="Pricing & Tax">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="MRP" error={errors.mrp}><NumberInput min="0" value={form.mrp} onChange={(e) => set('mrp', e.target.value)} /></Field>
          <Field label="Selling Price" error={errors.sellingPrice}><NumberInput min="0" value={form.sellingPrice} onChange={(e) => set('sellingPrice', e.target.value)} /></Field>
          <Field label="GST Rate %"><NumberInput min="0" max="28" value={form.gstRate} onChange={(e) => set('gstRate', e.target.value)} /></Field>
          <Field label="Discount %"><NumberInput min="0" max="100" value={form.discount} onChange={(e) => set('discount', e.target.value)} /></Field>
          <Field label="Product Tags"><Input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="fever, pain, otc" /></Field>
        </div>
      </Section>

      <Section title="Inventory / Batch">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Batch Number"><Input value={form.batchNumber} onChange={(e) => set('batchNumber', e.target.value)} placeholder="Auto-generated" /></Field>
          <Field label="Available Quantity"><NumberInput min="0" value={form.quantity} onChange={(e) => set('quantity', e.target.value)} /></Field>
          <Field label="Minimum Stock Level"><NumberInput min="0" value={form.minStock} onChange={(e) => set('minStock', e.target.value)} /></Field>
          <Field label="Manufacturing Date"><Input type="date" value={form.mfgDate} onChange={(e) => set('mfgDate', e.target.value)} /></Field>
          <Field label="Expiry Date" error={errors.expiryDate}><Input type="date" value={form.expiryDate} onChange={(e) => set('expiryDate', e.target.value)} /></Field>
          <Field label="Stock Reference"><Input value={form.purchaseRef} onChange={(e) => set('purchaseRef', e.target.value)} /></Field>
        </div>
      </Section>

      <Section title="Regulatory & Visibility">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Prescription Required">
            <Select value={form.prescriptionRequired ? 'yes' : 'no'} onChange={(e) => set('prescriptionRequired', e.target.value === 'yes')}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </Select>
          </Field>
          <Field label="Schedule / Classification">
            <Select value={form.schedule} onChange={(e) => set('schedule', e.target.value)}>
              {['OTC', 'Schedule H', 'Schedule H1', 'Schedule X'].map((item) => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Product Status">
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Check label="Visible in catalogue" checked={form.visible} onChange={(value) => set('visible', value)} />
          <Check label="Featured product" checked={form.featured} onChange={(value) => set('featured', value)} />
          <Check label="Homepage display" checked={form.homepageDisplay} onChange={(value) => set('homepageDisplay', value)} />
        </div>
      </Section>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Pill size={17} />}
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

const Section = ({ title, children }) => (
  <div className="rounded-3xl border border-slate-200/70 bg-white/60 p-5">
    <h3 className="mb-4 text-sm font-black uppercase tracking-[0.14em] text-slate-500">{title}</h3>
    {children}
  </div>
)

const Check = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700">
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-sky-600" />
    {label}
  </label>
)
