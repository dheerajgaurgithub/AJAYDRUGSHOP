import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import ProductCard from '../components/products/ProductCard'
import { useCatalog } from '../context/CatalogContext'

const PAGE_SIZE = 12

const heading = "font-['Manrope',sans-serif]"
const fieldCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10'
const pageBtn =
  'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700'

export default function Shop() {
  const { activeProducts, categories, getCategoryById } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || 'all')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)

  const [prevParams, setPrevParams] = useState(searchParams)
  if (searchParams !== prevParams) {
    setPrevParams(searchParams)
    setQuery(searchParams.get('q') || '')
    setCategory(searchParams.get('category') || 'all')
    setPage(1)
  }

  const updateQuery = (v) => { setQuery(v); setPage(1) }
  const updateCategory = (v) => { setCategory(v); setPage(1) }
  const updateSort = (v) => { setSort(v); setPage(1) }

  const filtered = useMemo(() => {
    let list = activeProducts
    if (category !== 'all') list = list.filter((p) => p.category === category)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.manufacturer || '').toLowerCase().includes(q) ||
          (p.composition || '').toLowerCase().includes(q) ||
          getCategoryById(p.category)?.name.toLowerCase().includes(q),
      )
    }
    switch (sort) {
      case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break
      case 'name': list = [...list].sort((a, b) => a.name.localeCompare(b.name)); break
      case 'rating': list = [...list].sort((a, b) => b.rating - a.rating); break
      default: list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviews - a.reviews)
    }
    return list
  }, [query, category, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
    setSort('featured')
    setPage(1)
    setSearchParams({})
  }

  return (
    <div className="bg-gradient-to-b from-emerald-50/60 via-white to-white font-['Inter',sans-serif] text-slate-600">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap');`}</style>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className={`${heading} text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl`}>Shop Medicines</h1>
          <p className="mt-2 text-slate-500">Browse genuine medicines and healthcare products.</p>
        </motion.div>

        {/* Simple controls */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Search medicines..."
              className={`${fieldCls} !pl-10`}
            />
          </div>
          <select
            value={category}
            onChange={(e) => updateCategory(e.target.value)}
            className={`${fieldCls} !w-auto`}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={sort}
            onChange={(e) => updateSort(e.target.value)}
            className={`${fieldCls} !w-auto`}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
            <option value="rating">Top Rated</option>
          </select>
          {(query || category !== 'all') && (
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Results */}
        <div className="mt-6">
          <p className="mb-4 text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{filtered.length}</span> products
            {category !== 'all' && (
              <>
                {' '}in <span className="font-semibold text-emerald-700">{getCategoryById(category)?.name}</span>
                <button
                  onClick={() => { updateCategory('all'); setSearchParams({}) }}
                  className="ml-2 text-emerald-700 hover:underline"
                >
                  <X size={12} className="inline" /> clear
                </button>
              </>
            )}
          </p>

          {paged.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <Search size={30} />
              </span>
              <h3 className={`${heading} mt-4 text-lg font-extrabold text-slate-900`}>No products found</h3>
              <p className="mt-1 text-sm text-slate-500">Try adjusting your search or category.</p>
              <button
                onClick={clearFilters}
                className={`${heading} mt-6 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30`}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {paged.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={pageBtn}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`h-9 w-9 rounded-full text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 ${
                        page === i + 1
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={pageBtn}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
