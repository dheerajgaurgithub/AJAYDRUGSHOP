import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Minus, Plus, Trash2, ArrowRight, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useCatalog } from '../context/CatalogContext'
import { formatINR, discountPercent } from '../utils/helpers'

/* Design tokens — Charcoal #1E293B · Sand #DBEAFE · Electric Blue #2F6BFF */
const heading = "font-['Manrope',sans-serif]"
const fontImport = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`
const btnPrimary =
  `${heading} inline-flex items-center justify-center gap-2 rounded-full bg-[#2F6BFF] font-bold text-white transition hover:bg-[#1D4FE0] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2F6BFF]/30`

export default function Cart() {
  const { getCategoryById } = useCatalog()
  const { cartDetails, updateQty, removeFromCart, totals } = useCart()

  if (cartDetails.length === 0) {
    return (
      <div className="bg-white font-['Inter',sans-serif]">
        <style>{fontImport}</style>
        <div className="mx-auto flex max-w-7xl flex-col items-center px-4 py-24 sm:px-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <ShoppingCart size={48} className="mx-auto text-[#2F6BFF]" />
            <h1 className={`${heading} mt-6 text-2xl font-bold tracking-tight text-[#1E293B]`}>Your cart is empty</h1>
            <p className="mt-2 text-[#1E293B]/60">Looks like you haven't added any medicines yet.</p>
            <Link to="/shop" className={`${btnPrimary} mt-7 px-8 py-3.5 text-sm`}>
              Start Shopping <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white font-['Inter',sans-serif] text-[#1E293B]/80">
      <style>{fontImport}</style>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className={`${heading} text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl`}>Shopping Cart</h1>
        <p className="mt-2 text-[#1E293B]/60">{cartDetails.length} item{cartDetails.length > 1 ? 's' : ''} in your cart</p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
          {/* Items */}
          <div>
            <div className="divide-y divide-[#1E293B]/15 border-y border-[#1E293B]/15">
              <AnimatePresence initial={false}>
                {cartDetails.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    className="flex gap-4 py-5"
                  >
                    <Link
                      to={`/product/${item.id}`}
                      title={getCategoryById(item.category)?.name}
                      className={`${heading} flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#2F6BFF] text-xl font-extrabold text-white transition hover:bg-[#2F6BFF] hover:text-white`}
                    >
                      {item.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/product/${item.id}`}
                            className={`${heading} text-[15px] font-bold text-[#1E293B] hover:text-[#2F6BFF]`}
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-[#1E293B]/55">{[item.manufacturer, item.packSize].filter(Boolean).join(' · ') || 'Medicine'}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 text-[#1E293B]/45 transition hover:text-red-600 focus:outline-none focus-visible:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center rounded-full border border-[#1E293B]/25 text-[#1E293B]">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="p-2 text-[#1E293B]/60 transition hover:text-[#2F6BFF] disabled:opacity-40 disabled:hover:text-[#1E293B]/60"
                            disabled={item.qty <= 1}
                            aria-label="Decrease"
                          ><Minus size={14} /></button>
                          <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="p-2 text-[#1E293B]/60 transition hover:text-[#2F6BFF] disabled:opacity-40 disabled:hover:text-[#1E293B]/60"
                            disabled={item.qty >= item.stock}
                            aria-label="Increase"
                          ><Plus size={14} /></button>
                        </div>

                        <div className="text-right">
                          <p className={`${heading} text-base font-bold text-[#1E293B]`}>{formatINR(item.price * item.qty)}</p>
                          <p className="text-xs text-[#1E293B]/50">
                            <span className="line-through">{formatINR(item.mrp * item.qty)}</span>
                            {' '}<span className="font-semibold text-[#2F6BFF]">{discountPercent(item.mrp, item.price)}% off</span>
                          </p>
                        </div>
                      </div>

                      {item.stock - item.qty <= 5 && item.stock > item.qty && (
                        <p className="mt-2 text-xs font-medium text-amber-700">Only {item.stock - item.qty} left in stock!</p>
                      )}
                      {item.prescription && (
                        <p className="mt-2 text-xs font-medium text-amber-700">Prescription required — upload at checkout</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <Link to="/shop" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F6BFF] hover:underline">
              ← Continue shopping
            </Link>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-2xl bg-[#DBEAFE]/25 p-6 lg:sticky lg:top-24">
            <h3 className={`${heading} text-lg font-bold text-[#1E293B]`}>Order Summary</h3>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-[#1E293B]/60">Subtotal (MRP)</dt><dd className="text-[#1E293B]">{formatINR(totals.mrpTotal)}</dd></div>
              <div className="flex justify-between font-medium text-[#2F6BFF]"><dt>Discount</dt><dd>-{formatINR(totals.discount)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#1E293B]/60">GST</dt><dd className="text-[#1E293B]">{formatINR(totals.tax)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#1E293B]/60">Delivery Charges</dt><dd className={totals.deliveryCharge === 0 ? 'font-semibold text-[#2F6BFF]' : 'text-[#1E293B]'}>{totals.deliveryCharge === 0 ? 'FREE' : formatINR(totals.deliveryCharge)}</dd></div>
              <div className="flex justify-between border-t border-[#1E293B]/20 pt-4">
                <dt className={`${heading} text-base font-bold text-[#1E293B]`}>Total Payable</dt>
                <dd className={`${heading} text-xl font-extrabold text-[#1E293B]`}>{formatINR(totals.total)}</dd>
              </div>
            </dl>
            {totals.subtotal < totals.freeDeliveryAbove && totals.subtotal > 0 && (
              <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-[#1E293B]">
                <Tag size={13} className="text-[#2F6BFF]" /> Add {formatINR(totals.freeDeliveryAbove - totals.subtotal)} more for FREE delivery
              </p>
            )}
            <Link to="/checkout" className={`${btnPrimary} mt-6 w-full py-3.5 text-sm`}>
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
            <p className="mt-3 text-center text-[11px] text-[#1E293B]/55">Login is required to review and place your order.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}