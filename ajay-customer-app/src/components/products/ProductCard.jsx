import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Eye, FileText } from 'lucide-react'
import { formatINR, discountPercent } from '../../utils/helpers'
import { useCart } from '../../context/CartContext'
import { useCatalog } from '../../context/CatalogContext'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart()
  const { getCategoryById } = useCatalog()
  const disc = discountPercent(product.mrp, product.price)
  const out = product.outOfStock || product.stock <= 0
  const cat = getCategoryById(product.category)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (index % 8) * 0.05 }}
      className="group relative flex flex-col overflow-hidden rounded-md border border-gray-200 bg-white hover:border-green-700"
    >
      <Link to={`/product/${product.id}`} className="relative block">
        <div className="flex h-44 items-center justify-center bg-green-50 p-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-md border border-green-100 bg-white">
            <span className="text-3xl font-bold text-green-700">
              {product.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
            </span>
          </div>
        </div>
        {disc > 0 && (
          <span className="absolute left-3 top-3 rounded bg-green-700 px-2 py-1 text-xs font-semibold text-white">
            {disc}% OFF
          </span>
        )}
        {product.prescription && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800">
            <FileText size={12} /> Rx
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-gray-500">{cat?.name}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold text-gray-900 group-hover:text-green-700">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-gray-500">{[product.manufacturer, product.packSize].filter(Boolean).join(' · ') || 'Medicine'}</p>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gray-900">{formatINR(product.price)}</span>
          <span className="text-sm text-gray-400 line-through">{formatINR(product.mrp)}</span>
        </div>

        <div className="mt-1 flex items-center gap-2">
          <span className={`text-xs font-medium ${out ? 'text-red-600' : 'text-green-700'}`}>
            {out ? 'Out of Stock' : 'In Stock'}
          </span>
          <span className="text-xs text-gray-500">★ {product.rating} ({product.reviews})</span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => addToCart(product.id)}
            disabled={out}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-green-700 px-3 py-2 text-xs font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart size={15} /> Add to Cart
          </button>
          <Link
            to={`/product/${product.id}`}
            className="flex items-center justify-center rounded-md border border-green-700 px-3 text-green-700 hover:bg-green-50"
            aria-label="View details"
          >
            <Eye size={16} />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}