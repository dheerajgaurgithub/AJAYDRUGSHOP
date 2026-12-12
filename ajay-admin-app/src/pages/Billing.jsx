import { useMemo, useState } from 'react'
import { Minus, Plus, Printer, Receipt, ShoppingCart, Trash2, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar, Select, Input, Modal, EmptyState, SearchInput, Field } from '../components/common/ui'
import { inr, titleCase } from '../utils/format'
import { productStock } from '../utils/inventory'
import { printElement } from '../utils/csv'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60'
const secondaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/40'
const qtyBtn =
  'rounded-lg bg-white p-1.5 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'

export default function Billing() {
  const { state, createSale, addCustomer } = useShop()
  const [search, setSearch] = useState('')
  const [bill, setBill] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [walkIn, setWalkIn] = useState({ name: '', mobile: '', email: '', address: '' })
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [discount, setDiscount] = useState(0)
  const [invoice, setInvoice] = useState(null)
  const [invoiceCustomer, setInvoiceCustomer] = useState(null)
  const [processing, setProcessing] = useState(false)

  const products = useMemo(() => state.products
    .map((product) => ({ ...product, stock: productStock(state.batches, product.id), category: state.categories.find((category) => category.id === product.categoryId)?.name }))
    .filter((product) => product.status === 'active'), [state.products, state.batches, state.categories])

  const visibleProducts = useMemo(() => {
    if (!search.trim()) return products.slice(0, 12)
    const term = search.trim().toLowerCase()
    return products.filter((product) => [product.name, product.category, product.packSize].join(' ').toLowerCase().includes(term)).slice(0, 18)
  }, [products, search])

  const customer = state.customers.find((item) => item.id === customerId)
  const totals = useMemo(() => {
    const subtotal = bill.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const tax = bill.reduce((sum, line) => {
      const product = products.find((item) => item.id === line.productId)
      return sum + line.price * line.quantity * ((product?.gstRate || 0) / 100)
    }, 0)
    const discountAmount = Math.min(Math.max(0, Number(discount) || 0), subtotal)
    return { subtotal, tax, discount: discountAmount, total: Math.max(0, subtotal - discountAmount + tax) }
  }, [bill, products, discount])

  const addItem = (product) => {
    if (product.stock <= 0) return toast.error(`${product.name} is out of stock.`)
    setBill((prev) => {
      const existing = prev.find((line) => line.productId === product.id)
      if (existing) {
        if (existing.quantity >= product.stock) return prev
        return prev.map((line) => (line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line))
      }
      return [...prev, { productId: product.id, name: product.name, quantity: 1, price: product.sellingPrice, stock: product.stock, image: product.image }]
    })
  }

  const updateQty = (productId, delta) => {
    setBill((prev) => prev.map((line) => {
      if (line.productId !== productId) return line
      const product = products.find((item) => item.id === productId)
      const next = Math.max(0, Math.min(product?.stock || line.stock, line.quantity + delta))
      return { ...line, quantity: next }
    }).filter((line) => line.quantity > 0))
  }

  const checkout = async () => {
    if (!bill.length) return toast.error('Add items to the bill first.')
    setProcessing(true)

    let saleCustomerId = customerId || undefined
    let saleCustomerName = customer?.name || 'Walk-in Customer'
    let billCustomer = customer || null

    if (!customerId) {
      const hasDetails = Object.values(walkIn).some((value) => String(value || '').trim())
      if (hasDetails) {
        if (!walkIn.name.trim() || !walkIn.mobile.trim()) {
          setProcessing(false)
          return toast.error('Enter customer name and mobile for walk-in billing.')
        }
        const created = await addCustomer({
          name: walkIn.name.trim(),
          mobile: walkIn.mobile.trim(),
          email: walkIn.email.trim(),
          address: walkIn.address.trim(),
          city: '',
          state: '',
          pin: '',
        })
        if (!created?.ok) {
          setProcessing(false)
          return toast.error(created?.error || 'Could not save customer details.')
        }
        saleCustomerId = created.data.id
        saleCustomerName = created.data.name
        billCustomer = created.data
      }
    }

    const result = await createSale({
      items: bill.map((line) => ({ productId: line.productId, quantity: line.quantity, price: line.price })),
      customerId: saleCustomerId,
      customerName: saleCustomerName,
      paymentMethod,
      discountAmount: totals.discount,
    })
    setProcessing(false)
    if (!result.ok) return toast.error(result.error)
    setInvoice(result.sale)
    setInvoiceCustomer(billCustomer)
    setBill([])
    setDiscount(0)
    setWalkIn({ name: '', mobile: '', email: '', address: '' })
    toast.success(`${result.sale.invoiceNumber} generated.`)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Sales & Billing" subtitle="Point-of-sale billing with FEFO stock deduction, GST estimate and invoice generation." />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Product picker */}
        <div className="space-y-5">
          <Card className="rounded-3xl border border-slate-200/70 bg-white shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Medicine Search</h3>
                <p className="text-xs text-slate-500">Search by name, category or pack size.</p>
              </div>
              <SearchInput value={search} onChange={setSearch} placeholder="Scan or search..." className="w-full max-w-sm" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => addItem(product)}
                  disabled={product.stock <= 0}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:border-slate-200 disabled:hover:shadow-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <Avatar name={product.name} image={product.image} className="h-12 w-12 rounded-2xl" />
                    <Badge tone={product.stock <= 0 ? 'red' : product.stock <= 20 ? 'amber' : 'green'}>{product.stock} left</Badge>
                  </div>
                  <p className="mt-3 line-clamp-2 font-bold text-slate-900">{product.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{product.category} · {product.packSize}</p>
                  <p className="mt-2 text-lg font-extrabold text-emerald-700">{inr(product.sellingPrice)}</p>
                </button>
              ))}
            </div>
            {!visibleProducts.length && <EmptyState title="No products" message="Try another search term." />}
          </Card>
        </div>

        {/* Current bill */}
        <Card className="h-fit rounded-3xl border border-slate-200/70 bg-white shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><ShoppingCart size={18} /></span>
                Current Bill
              </h3>
              <p className="mt-1 text-xs text-slate-500">{bill.reduce((sum, line) => sum + line.quantity, 0)} units</p>
            </div>
            <Badge tone="blue">{state.settings.operations.invoicePrefix}****</Badge>
          </div>

          <div className="space-y-3">
            {bill.map((line) => (
              <div key={line.productId} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{line.name}</p>
                    <p className="text-xs text-slate-500">{inr(line.price)} each · {line.stock} available</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBill((prev) => prev.filter((item) => item.productId !== line.productId))}
                    aria-label={`Remove ${line.name}`}
                    className="rounded-lg bg-red-50 p-1.5 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => updateQty(line.productId, -1)} aria-label="Decrease quantity" className={qtyBtn}><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-extrabold text-slate-900">{line.quantity}</span>
                    <button type="button" onClick={() => updateQty(line.productId, 1)} aria-label="Increase quantity" className={qtyBtn}><Plus size={14} /></button>
                  </div>
                  <p className="font-extrabold text-slate-900">{inr(line.price * line.quantity)}</p>
                </div>
              </div>
            ))}
            {!bill.length && (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Add medicines to start a bill.
              </p>
            )}
          </div>

          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex items-center gap-2">
                <UserRound size={18} className="text-emerald-600" />
                <Select value={customerId} onChange={(event) => setCustomerId(event.target.value)} className="!border-0 !bg-transparent !p-0 font-bold">
                  <option value="">Walk-in Customer</option>
                  {state.customers.filter((item) => item.status === 'active').map((item) => <option key={item.id} value={item.id}>{item.name} · {item.mobile}</option>)}
                </Select>
              </div>
              {!customerId && (
                <div className="grid gap-2 md:grid-cols-2">
                  <Field label="Customer name"><Input value={walkIn.name} onChange={(event) => setWalkIn((prev) => ({ ...prev, name: event.target.value }))} placeholder="Walk-in customer name" /></Field>
                  <Field label="Mobile"><Input value={walkIn.mobile} onChange={(event) => setWalkIn((prev) => ({ ...prev, mobile: event.target.value }))} placeholder="Mobile number" /></Field>
                  <Field label="Email"><Input type="email" value={walkIn.email} onChange={(event) => setWalkIn((prev) => ({ ...prev, email: event.target.value }))} placeholder="Email (optional)" /></Field>
                  <Field label="Address"><Input value={walkIn.address} onChange={(event) => setWalkIn((prev) => ({ ...prev, address: event.target.value }))} placeholder="Address (optional)" /></Field>
                </div>
              )}
            </div>

            <Select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="cod">COD</option>
            </Select>

            <Field label="Discount amount (₹)"><Input type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} /></Field>

            <div className="space-y-2 rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-950 p-5 text-white shadow-lg shadow-emerald-900/20">
              <Row label="Subtotal" value={inr(totals.subtotal)} dark />
              <Row label="GST estimate" value={inr(totals.tax)} dark />
              <Row label="Discount" value={`- ${inr(totals.discount)}`} dark />
              <div className="flex items-center justify-between border-t border-white/15 pt-3">
                <span className="font-bold">Total</span>
                <span className="text-2xl font-extrabold text-emerald-200">{inr(totals.total)}</span>
              </div>
            </div>

            <button type="button" onClick={checkout} disabled={processing || !bill.length} className={`${primaryBtn} w-full !py-3.5`}>
              {processing ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Receipt size={18} />}
              {processing ? 'Processing...' : 'Generate Invoice'}
            </button>
          </div>
        </Card>
      </div>

      <Modal open={Boolean(invoice)} onClose={() => setInvoice(null)} title={invoice?.invoiceNumber || 'Invoice'} wide>
        {invoice && <InvoicePreview sale={invoice} customer={invoiceCustomer} onPrint={() => printElement('pos-invoice')} onClose={() => setInvoice(null)} />}
      </Modal>
    </div>
  )
}

const Row = ({ label, value, dark = false }) => (
  <div className="flex items-center justify-between text-sm">
    <span className={dark ? 'text-emerald-100/80' : 'text-slate-500'}>{label}</span>
    <span className={`font-bold ${dark ? '' : 'text-slate-900'}`}>{value}</span>
  </div>
)

export const InvoicePreview = ({ sale, customer, onPrint, onClose }) => {
  const { state } = useShop()
  return (
    <div id="pos-invoice" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-2xl font-extrabold text-emerald-800">{state.settings.shop.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{state.settings.shop.address}</p>
          <p className="text-xs text-slate-500">{state.settings.shop.phone} · {state.settings.shop.email}</p>
        </div>
        <div className="text-right">
          <Badge tone="green">Paid / {titleCase(sale.paymentStatus)}</Badge>
          <p className="mt-2 font-mono text-sm font-extrabold text-slate-900">{sale.invoiceNumber}</p>
          <p className="text-xs text-slate-500">{new Date(sale.saleDate).toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="grid gap-4 py-5 md:grid-cols-2">
        <div>
          <p className="label">Customer</p>
          <p className="font-bold text-slate-900">{sale.customerName}</p>
          <p className="text-sm text-slate-500">{customer?.mobile || 'Walk-in'}</p>
        </div>
        <div className="md:text-right">
          <p className="label">Payment</p>
          <p className="font-bold text-slate-900">{titleCase(sale.paymentMethod)}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="data-table w-full">
          <thead><tr><th>Item</th><th>Batch</th><th>Qty</th><th>Price</th><th>GST</th><th className="text-right">Total</th></tr></thead>
          <tbody>
            {sale.items.map((item, index) => {
              const line = item.price * item.quantity
              const tax = line * ((item.gstRate || 0) / 100)
              return (
                <tr key={`${item.productId}-${index}`}>
                  <td className="font-bold">{item.name}</td>
                  <td className="font-mono text-xs">{item.allocations?.map((allocation) => allocation.batchNumber).join(', ') || 'FEFO'}</td>
                  <td>{item.quantity}</td>
                  <td>{inr(item.price)}</td>
                  <td>{item.gstRate || 0}%</td>
                  <td className="text-right font-black">{inr(line + tax)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="ml-auto mt-5 max-w-xs space-y-2 text-sm">
        <Row label="Subtotal" value={inr(sale.subtotal)} />
        <Row label="Discount" value={`- ${inr(sale.discount)}`} />
        <Row label="GST" value={inr(sale.tax)} />
        <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-emerald-800">
          <span>Total</span><span>{inr(sale.total)}</span>
        </div>
      </div>

      <p className="mt-6 rounded-2xl bg-emerald-50/70 p-3 text-center text-xs text-emerald-900">{state.settings.operations.invoiceFooter}</p>

      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className={secondaryBtn} onClick={onClose}>Close</button>
        <button type="button" className={primaryBtn} onClick={onPrint}><Printer size={16} /> Print</button>
      </div>
    </div>
  )
}