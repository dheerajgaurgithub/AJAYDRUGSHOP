import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShoppingCart, FileText, Minus, Plus, Star, Truck, ShieldCheck,
  RotateCcw, BadgeCheck, Package,
} from 'lucide-react'
import ProductCard from '../components/products/ProductCard'
import { useCatalog } from '../context/CatalogContext'
import { useCart } from '../context/CartContext'
import { formatINR, discountPercent } from '../utils/helpers'
import NotFound from './NotFound'

const heading = "font-['Manrope',sans-serif]"

export default function ProductDetails() {
  const { id } = useParams()
  const { getProductById, activeProducts, getCategoryById } = useCatalog()
  const product = getProductById(id)
  const [qty, setQty] = useState(1)
  const { addToCart } = useCart()

  const related = useMemo(() => {
    if (!product) return []
    return activeProducts
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4)
  }, [product])

  if (!product || !product.active) return <NotFound />

  const disc = discountPercent(product.mrp, product.price)
  const out = product.outOfStock || product.stock <= 0
  const cat = getCategoryById(product.category)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 font-['Inter',sans-serif] text-[#1E293B]/80 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-[#1E293B]/55">
        <Link to="/" className="hover:text-[#2F6BFF]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#2F6BFF]">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`} className="hover:text-[#2F6BFF]">{cat?.name}</Link>
        <span>/</span>
        <span className="font-medium text-[#1E293B]">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className={`relative flex h-[380px] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${cat?.color || 'from-[#DBEAFE] to-[#DBEAFE]'} shadow-xl sm:h-[480px]`}
        >
          <div className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/25 blur-2xl" />
          <motion.div
            animate={{ y: [0, -14, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-36 w-36 items-center justify-center rounded-3xl bg-white shadow-2xl sm:h-44 sm:w-44"
          >
            <span className={`${heading} text-5xl font-bold text-[#2F6BFF] sm:text-6xl`}>
              {product.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
            </span>
          </motion.div>
          {disc > 0 && (
            <span className="absolute left-5 top-5 rounded-full bg-emerald-500 px-3 py-1.5 text-sm font-bold text-white shadow">
              {disc}% OFF
            </span>
          )}
          {product.prescription && (
            <span className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
              <FileText size={13} /> Prescription Required
            </span>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <p className="text-sm font-semibold uppercase tracking-widest text-[#2F6BFF]">{cat?.name}</p>
          <h1 className={`${heading} mt-2 text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl`}>{product.name}</h1>
          {product.manufacturer && <p className="mt-1 text-[#1E293B]/60">by {product.manufacturer}</p>}

          <div className="mt-3 flex items-center gap-3">
            <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
              <Star size={14} fill="currentColor" /> {product.rating}
            </span>
            <span className="text-sm text-[#1E293B]/55">{product.reviews} ratings</span>
            <span className={`text-sm font-medium ${out ? 'text-red-600' : 'text-emerald-600'}`}>
              {out ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className={`${heading} text-4xl font-bold text-[#1E293B]`}>{formatINR(product.price)}</span>
            <span className="text-xl text-[#1E293B]/45 line-through">{formatINR(product.mrp)}</span>
            {disc > 0 && <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">Save {formatINR(product.mrp - product.price)}</span>}
          </div>

          <div className="mt-6 rounded-2xl border border-[#1E293B]/10 bg-[#DBEAFE]/25 p-5">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div><dt className="text-[#1E293B]/50">Composition</dt><dd className="font-medium text-[#1E293B]">{product.composition}</dd></div>
              <div><dt className="text-[#1E293B]/50">Pack Size</dt><dd className="font-medium text-[#1E293B]">{product.packSize}</dd></div>
              <div><dt className="text-[#1E293B]/50">Manufacturer</dt><dd className="font-medium text-[#1E293B]">{product.manufacturer}</dd></div>
              <div><dt className="text-[#1E293B]/50">Category</dt><dd className="font-medium text-[#1E293B]">{cat?.name}</dd></div>
            </dl>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#1E293B]/70">{product.description}</p>

          {product.prescription && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <FileText size={18} className="mt-0.5 shrink-0" />
              <p>
                This is a <strong>prescription medicine</strong>. You will need to upload a valid prescription
                at checkout. Orders remain pending until our team verifies it. This site does not provide
                medical advice or treatment recommendations.
              </p>
            </div>
          )}

          {/* Quantity + Add to cart */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-[#1E293B]/20 bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-[#1E293B]/60 transition hover:text-[#2F6BFF] disabled:opacity-40"
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className={`${heading} w-10 text-center text-sm font-bold text-[#1E293B]`}>{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-[#1E293B]/60 transition hover:text-[#2F6BFF] disabled:opacity-40"
                disabled={qty >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              onClick={() => !out && addToCart(product.id, qty)}
              disabled={out}
              className="btn-primary flex-1 !py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-10"
            >
              <ShoppingCart size={18} /> {out ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, label: 'Free delivery above ₹149' },
              { icon: ShieldCheck, label: '100% Genuine' },
              { icon: RotateCcw, label: 'Easy returns' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-xl border border-[#1E293B]/10 bg-[#DBEAFE]/25 p-3">
                <Icon size={20} className="mx-auto text-[#2F6BFF]" />
                <p className="mt-1.5 text-[11px] font-medium leading-tight text-[#1E293B]/60">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className={`${heading} mb-8 flex items-center gap-2 text-2xl font-bold tracking-tight text-[#1E293B]`}>
            <Package size={24} className="text-[#2F6BFF]" /> Related Products
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      <div className="mt-10 flex items-center gap-2 text-sm text-[#1E293B]/55">
        <BadgeCheck size={15} className="text-[#2F6BFF]" /> All products are verified genuine. Always consult a doctor before use.
      </div>
    </div>
  )
}
