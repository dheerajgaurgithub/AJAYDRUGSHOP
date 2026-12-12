import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, MapPin, Wallet, FileUp, FileText, Check, ShieldCheck, AlertTriangle, ArrowLeft, Banknote, Smartphone, Landmark } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useOrders } from '../context/OrderContext'
import { isValidPin, formatINR } from '../utils/helpers'
import { useCatalog } from '../context/CatalogContext'
import toast from 'react-hot-toast'

const emptyAddress = { label: 'Home', house: '', street: '', area: '', landmark: '', city: '', state: '', pin: '' }

/* Design tokens — Emerald #059669 · Deep Teal #0F3D3A · Slate text · soft Mint surfaces */
const heading = "font-['Manrope',sans-serif]"
const labelCls = 'mb-1.5 block text-sm font-semibold text-slate-700'
const inputBase =
  'w-full rounded-xl border bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'
const inputOk = 'border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10'
const inputBad = 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/10'
const primaryBtn =
  `${heading} inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60`
const card = 'rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm sm:p-7'
const sectionTitle = `${heading} mb-5 flex items-center gap-3 text-lg font-extrabold text-slate-900`
const iconBadge = 'flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600'

export default function Checkout() {
  const { user } = useAuth()
  const { cartDetails, totals, clearCart } = useCart()
  const { addresses, placeOrder, addAddress } = useOrders()
  const { getCategoryById } = useCatalog()
  const navigate = useNavigate()

  const needsRx = cartDetails.some((i) => i.prescription)

  const customer = {
    name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
  }
  const [address, setAddress] = useState(emptyAddress)
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [payment, setPayment] = useState('cod')
  const [rxFile, setRxFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)

  const setAddr = (k) => (e) => setAddress((a) => ({ ...a, [k]: e.target.value }))

  const applySavedAddress = (addr) => {
    setSelectedAddressId(addr.id)
    setAddress({
      label: addr.label || 'Home', house: addr.house || '', street: addr.street || '',
      area: addr.area || '', landmark: addr.landmark || '', city: addr.city || '',
      state: addr.state || '', pin: addr.pin || '',
    })
  }

  const submitOrder = async () => {
    const errs = {}
    if (!address.house.trim()) errs.house = 'House/Flat number is required'
    if (!address.street.trim()) errs.street = 'Street is required'
    if (!address.area.trim()) errs.area = 'Area is required'
    if (!address.city.trim()) errs.city = 'City is required'
    if (!address.state.trim()) errs.state = 'State is required'
    if (!isValidPin(address.pin)) errs.pin = 'Enter a valid 6-digit PIN code'
    if (needsRx && !rxFile) errs.rx = 'A prescription upload is required for prescription medicines'
    setErrors(errs)
    if (Object.keys(errs).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setPlacing(true)
    try {
      const fullAddress = { ...address, name: customer.name, mobile: customer.mobile }
      const exists = addresses.some(
        (a) => a.house === address.house && a.pin === address.pin && a.city === address.city,
      )
      if (!exists) await addAddress(fullAddress)

      const order = await placeOrder({
        customer,
        address: fullAddress,
        items: cartDetails.map((i) => ({ id: i.id, qty: i.qty })),
        paymentMethod: payment,
        prescriptionFile: rxFile,
      })
      if (order?.id) {
        clearCart()
        navigate(`/order-success/${order.id}`)
      } else {
        toast.error('Could not place order. Please try again.')
      }
    } catch (error) {
      toast.error(error?.message || 'Could not place order.')
    } finally {
      setPlacing(false)
    }
  }

  const errCls = (key) => (errors[key] ? inputBad : inputOk)
  const errMsg = (key) => errors[key] && <p className="mt-1.5 text-xs font-medium text-red-600">{errors[key]}</p>

  const input = (k, label, placeholder, required = true) => (
    <div>
      <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
      <input value={address[k]} onChange={setAddr(k)} placeholder={placeholder} className={`${inputBase} ${errCls(k)}`} />
      {errMsg(k)}
    </div>
  )

  const paymentOptions = [
    { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', Icon: Banknote },
    { id: 'upi', label: 'UPI', desc: 'Pay via any UPI app', Icon: Smartphone },
    { id: 'netbanking', label: 'NetBanking', desc: 'Net banking transfer', Icon: Landmark },
  ]

  if (cartDetails.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-24 font-['Inter',sans-serif] text-slate-600">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
          <AlertTriangle size={32} />
        </span>
        <h1 className={`${heading} mt-4 text-2xl font-extrabold tracking-tight text-slate-900`}>Nothing to checkout</h1>
        <p className="mt-2 text-slate-500">Your cart is empty.</p>
        <Link to="/shop" className={`${primaryBtn} mt-6`}>Browse Medicines</Link>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-b from-emerald-50/60 via-white to-white">
      <div className="mx-auto max-w-7xl px-4 py-10 font-['Inter',sans-serif] text-slate-600 sm:px-6">
        <Link to="/cart" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
          <ArrowLeft size={15} /> Back to cart
        </Link>
        <h1 className={`${heading} text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl`}>Checkout</h1>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
          <ShieldCheck size={15} className="text-emerald-600" /> Logged in as {user?.name}. Orders are linked to your account.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* Customer details */}
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className={card}>
              <h2 className={sectionTitle}>
                <span className={iconBadge}><User size={18} /></span> Customer Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Full Name</label>
                  <input value={customer.name} disabled className={`${inputBase} ${inputOk}`} />
                </div>
                <div>
                  <label className={labelCls}>Mobile Number</label>
                  <input value={customer.mobile} disabled className={`${inputBase} ${inputOk}`} />
                </div>
                <div>
                  <label className={labelCls}>Email</label>
                  <input value={customer.email} disabled className={`${inputBase} ${inputOk}`} />
                </div>
              </div>
            </motion.section>

            {/* Delivery address */}
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className={card}>
              <h2 className={sectionTitle}>
                <span className={iconBadge}><MapPin size={18} /></span> Delivery Address
              </h2>

              {addresses.length > 0 && (
                <div className="mb-5">
                  <p className={labelCls}>Saved Addresses</p>
                  <div className="flex flex-wrap gap-2">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => applySavedAddress(a)}
                        className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 ${
                          selectedAddressId === a.id
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/40'
                        }`}
                      >
                        <span className="block font-bold">{a.label || 'Address'}</span>
                        {a.house}, {a.city} — {a.pin}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Address Label</label>
                  <select value={address.label} onChange={setAddr('label')} className={`${inputBase} ${inputOk}`}>
                    <option>Home</option><option>Work</option><option>Other</option>
                  </select>
                </div>
                {input('house', 'House / Flat Number', 'e.g. 12, Shanti Nagar')}
                {input('street', 'Street', 'Street name')}
                {input('area', 'Area / Locality', 'Area name')}
                {input('landmark', 'Landmark', 'Nearby landmark (optional)', false)}
                {input('city', 'City', 'City')}
                {input('state', 'State', 'State')}
                {input('pin', 'PIN Code', '6-digit PIN')}
              </div>
            </motion.section>

            {/* Prescription upload */}
            {needsRx && (
              <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6 sm:p-7">
                <h2 className={`${heading} mb-2 flex items-center gap-3 text-lg font-extrabold text-amber-900`}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><FileText size={18} /></span>
                  Prescription Upload <span className="text-red-500">*</span>
                </h2>
                <p className="mb-4 text-sm leading-6 text-amber-800">
                  Your cart contains prescription medicines. Upload a clear photo or PDF of the prescription.
                  Orders stay pending until verification — they will not be auto-approved.
                </p>
                <label className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
                  rxFile ? 'border-emerald-400 bg-emerald-50' : 'border-amber-300 bg-white hover:border-amber-400'
                }`}>
                  <input
                    type="file" accept="image/*,.pdf" className="hidden"
                    onChange={(e) => setRxFile(e.target.files?.[0] || null)}
                  />
                  {rxFile ? (
                    <>
                      <Check size={28} className="text-emerald-600" />
                      <span className="text-sm font-semibold text-slate-900">{rxFile.name}</span>
                      <span className="text-xs text-slate-500">Click to change file</span>
                    </>
                  ) : (
                    <>
                      <FileUp size={30} className="text-amber-500" />
                      <span className="text-sm font-semibold text-slate-900">Click to upload prescription</span>
                      <span className="text-xs text-slate-500">Images or PDF, max 5MB</span>
                    </>
                  )}
                </label>
                {errors.rx && <p className="mt-2 text-xs font-medium text-red-600">{errors.rx}</p>}
              </motion.section>
            )}

            {/* Payment */}
            <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={card}>
              <h2 className={sectionTitle}>
                <span className={iconBadge}><Wallet size={18} /></span> Payment Method
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {paymentOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPayment(opt.id)}
                    className={`relative rounded-2xl border-2 p-4 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 ${
                      payment === opt.id
                        ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-600/10'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${payment === opt.id ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
                      <opt.Icon size={20} />
                    </span>
                    <p className={`${heading} mt-3 text-sm font-bold text-slate-900`}>{opt.label}</p>
                    <p className="text-xs text-slate-500">{opt.desc}</p>
                    {payment === opt.id && (
                      <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Your selected payment method is saved with the order. Online payments are confirmed before dispatch.
              </p>
            </motion.section>
          </div>

          {/* Order summary */}
          <aside className={`h-fit ${card} lg:sticky lg:top-24`}>
            <h3 className={`${heading} text-lg font-extrabold text-slate-900`}>Order Summary</h3>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {cartDetails.map((i) => (
                <div key={i.id} className="flex items-center gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getCategoryById(i.category)?.color || 'from-emerald-500 to-teal-500'} text-xs font-bold text-white`}>
                    {i.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{i.name}</p>
                    <p className="text-xs text-slate-500">Qty: {i.qty}{i.prescription ? ' · Rx' : ''}</p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{formatINR(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium text-slate-900">{formatINR(totals.subtotal)}</dd></div>
              <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd className="font-medium">-{formatINR(totals.discount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">GST</dt><dd className="font-medium text-slate-900">{formatINR(totals.tax)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd className={totals.deliveryCharge === 0 ? 'font-semibold text-emerald-600' : 'font-medium text-slate-900'}>{totals.deliveryCharge === 0 ? 'FREE' : formatINR(totals.deliveryCharge)}</dd></div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                <dt className={`${heading} font-extrabold text-slate-900`}>Total</dt>
                <dd className={`${heading} text-2xl font-extrabold text-emerald-700`}>{formatINR(totals.total)}</dd>
              </div>
            </dl>
            <button onClick={submitOrder} disabled={placing} className={`${primaryBtn} mt-5 w-full !py-3.5`}>
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>
            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
              By placing this order you agree to our Terms & Conditions and Prescription Policy.
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}