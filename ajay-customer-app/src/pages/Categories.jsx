import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useCatalog } from '../context/CatalogContext'

/* Design tokens — Emerald #059669 · Deep Teal #0F3D3A · Slate text · soft Mint surfaces */
const heading = "font-['Manrope',sans-serif]"

export default function Categories() {
  const { categories, products } = useCatalog()
  return (
    <div className="bg-gradient-to-b from-emerald-50/60 via-white to-white font-['Inter',sans-serif] text-slate-600">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className={`${heading} text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl`}>Categories</h1>
          <p className="mt-2 text-slate-500">Explore our complete range of healthcare categories.</p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, i) => {
            const Icon = cat.icon
            const count = products.filter((p) => p.category === cat.id && p.active).length
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
              >
                <Link
                  to={`/shop?category=${cat.id}`}
                  className="group flex items-center gap-5 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/5 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30"
                >
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-16 w-16 shrink-0 rounded-2xl object-cover shadow-sm transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition duration-300 group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon size={30} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className={`${heading} text-lg font-extrabold text-slate-900`}>{cat.name}</h3>
                    <p className="mt-0.5 text-sm text-slate-500 line-clamp-1">{cat.description}</p>
                    <p className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{count} products</p>
                  </div>
                  <ArrowRight
                    size={20}
                    className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                  />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}