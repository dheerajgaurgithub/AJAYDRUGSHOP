import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Plus, Pencil, Trash2, X, Save, Home, Briefcase } from 'lucide-react'
import { useOrders } from '../context/OrderContext'
import { isValidPin } from '../utils/helpers'

const empty = { label: 'Home', house: '', street: '', area: '', landmark: '', city: '', state: '', pin: '' }

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"
const labelCls = 'mb-1 block text-sm font-medium text-[#1E293B]'
const fieldBase =
  'w-full border-0 border-b bg-transparent py-2.5 text-sm text-[#1E293B] placeholder-[#1E293B]/40 outline-none transition-colors focus:ring-0'
const fieldOk = 'border-[#1E293B]/25 focus:border-[#2F6BFF]'
const fieldBad = 'border-red-500 focus:border-red-500'
const btnPrimary =
  `${heading} inline-flex items-center justify-center gap-2 rounded-full bg-[#2F6BFF] font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`

export default function Addresses() {
  const { addresses, addAddress, updateAddress, deleteAddress } = useOrders()
  const [editing, setEditing] = useState(null) // null | 'new' | addressId
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})

  const startNew = () => { setForm(empty); setErrors({}); setEditing('new') }
  const startEdit = (a) => { setForm({ label: a.label || 'Home', house: a.house, street: a.street, area: a.area, landmark: a.landmark, city: a.city, state: a.state, pin: a.pin }); setErrors({}); setEditing(a.id) }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.house.trim()) errs.house = 'Required'
    if (!form.street.trim()) errs.street = 'Required'
    if (!form.city.trim()) errs.city = 'Required'
    if (!form.pin || !isValidPin(form.pin)) errs.pin = 'Valid 6-digit PIN required'
    setErrors(errs)
    if (Object.keys(errs).length) return

    if (editing === 'new') addAddress(form)
    else updateAddress(editing, form)
    setEditing(null)
  }

  const input = (k, label, placeholder, required = true) => (
    <div>
      <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
      <input
        value={form[k]}
        onChange={set(k)}
        placeholder={placeholder}
        className={`${fieldBase} ${errors[k] ? fieldBad : fieldOk}`}
      />
      {errors[k] && <p className="mt-1.5 text-xs text-red-600">{errors[k]}</p>}
    </div>
  )

  return (
    <div className="space-y-6 font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <div className="flex items-center justify-between gap-3">
        <h2 className={`${heading} text-xl font-bold tracking-tight text-[#1E293B]`}>Saved Addresses</h2>
        <button onClick={startNew} className={`${btnPrimary} px-4 py-2 text-xs`}><Plus size={15} /> Add Address</button>
      </div>

      <AnimatePresence>
        {editing && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={save}
            className="overflow-hidden rounded-2xl bg-[#DBEAFE]/25 p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className={`${heading} text-base font-bold text-[#1E293B]`}>{editing === 'new' ? 'New Address' : 'Edit Address'}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#1E293B]/50 transition hover:text-[#2F6BFF] focus:outline-none focus-visible:text-[#2F6BFF]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Label</label>
                <select value={form.label} onChange={set('label')} className={`${fieldBase} ${fieldOk}`}>
                  <option>Home</option><option>Work</option><option>Other</option>
                </select>
              </div>
              {input('house', 'House / Flat Number', 'e.g. 12, Shanti Nagar')}
              {input('street', 'Street', 'Street name')}
              {input('area', 'Area / Locality', 'Area name')}
              {input('landmark', 'Landmark', 'Optional', false)}
              {input('city', 'City', 'City')}
              {input('state', 'State', 'State')}
              {input('pin', 'PIN Code', '6-digit PIN')}
            </div>
            <button type="submit" className={`${btnPrimary} mt-6 px-6 py-2.5 text-sm`}><Save size={15} /> Save Address</button>
          </motion.form>
        )}
      </AnimatePresence>

      {addresses.length === 0 && editing !== 'new' ? (
        <div className="py-16 text-center">
          <MapPin size={36} className="mx-auto text-[#2F6BFF]" />
          <p className="mt-3 text-sm text-[#1E293B]/60">No saved addresses yet.</p>
          <button onClick={startNew} className={`${btnPrimary} mt-5 px-6 py-2.5 text-xs`}>Add Your First Address</button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-[#DBEAFE]/25 p-5">
              <div className="flex items-start justify-between">
                <span className={`${heading} flex items-center gap-2 text-sm font-bold text-[#1E293B]`}>
                  {a.label === 'Work' ? <Briefcase size={16} className="text-[#2F6BFF]" /> : <Home size={16} className="text-[#2F6BFF]" />}
                  {a.label || 'Address'}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => startEdit(a)}
                    className="rounded-lg p-1.5 text-[#1E293B]/50 transition hover:bg-white hover:text-[#2F6BFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6BFF]/40"
                    aria-label="Edit"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => deleteAddress(a.id)}
                    className="rounded-lg p-1.5 text-[#1E293B]/50 transition hover:bg-white hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                    aria-label="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#1E293B]/75">
                {a.house}, {a.street}, {a.area}{a.landmark ? `, Near ${a.landmark}` : ''}, {a.city}, {a.state} — {a.pin}
              </p>
              {(a.name || a.mobile) && <p className="mt-2 text-xs text-[#1E293B]/55">{a.name} · {a.mobile}</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}