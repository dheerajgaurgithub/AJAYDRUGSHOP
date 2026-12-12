import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Edit3, Eye, Pill, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import { PageHeader, Card, Badge, Avatar, SearchInput, Select, Pagination, ConfirmDialog, EmptyState } from '../components/common/ui'
import { formatDate, inr, statusTone, titleCase } from '../utils/format'
import { batchExpiryDate, daysToExpiry, productStock } from '../utils/inventory'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'
const th = 'whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-slate-500'
const td = 'px-4 py-3.5 align-middle text-sm text-slate-700'

export default function Products() {
  const { state, deleteProduct, toggleProductStatus } = useShop()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [categoryId, setCategoryId] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [expiryFilter, setExpiryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const pageSize = 8
  const lowThreshold = state.settings.operations.lowStockThreshold
  const expiryThreshold = state.settings.operations.expiryAlertThresholdDays

  const rows = useMemo(() => {
    let list = state.products.map((product) => {
      const productBatches = state.batches.filter((batch) => batch.productId === product.id)
      const stock = productStock(state.batches, product.id)
      const nextExpiry = productBatches.map(batchExpiryDate).filter(Boolean).sort()[0]
      const expiryDays = nextExpiry ? daysToExpiry({ expiryDate: nextExpiry }) : null
      return { ...product, stock, nextExpiry, expiryDays, categoryName: state.categories.find((category) => category.id === product.categoryId)?.name || 'Uncategorized' }
    })
    if (search) {
      const term = search.toLowerCase()
      list = list.filter((product) => [product.name, product.categoryName, product.packSize].join(' ').toLowerCase().includes(term))
    }
    if (categoryId) list = list.filter((product) => product.categoryId === categoryId)
    if (stockFilter === 'in') list = list.filter((product) => product.stock > lowThreshold)
    if (stockFilter === 'low') list = list.filter((product) => product.stock > 0 && product.stock <= lowThreshold)
    if (stockFilter === 'out') list = list.filter((product) => product.stock <= 0)
    if (expiryFilter === 'expired') list = list.filter((product) => product.expiryDays !== null && product.expiryDays < 0)
    if (expiryFilter === 'near') list = list.filter((product) => product.expiryDays !== null && product.expiryDays >= 0 && product.expiryDays <= expiryThreshold)
    if (expiryFilter === 'ok') list = list.filter((product) => product.expiryDays === null || product.expiryDays > expiryThreshold)
    list.sort((a, b) => {
      if (sortBy === 'price') return (b.sellingPrice || 0) - (a.sellingPrice || 0)
      if (sortBy === 'stock') return b.stock - a.stock
      if (sortBy === 'expiry') return (a.expiryDays ?? 9999) - (b.expiryDays ?? 9999)
      return a.name.localeCompare(b.name)
    })
    return list
  }, [state.products, state.batches, state.categories, search, categoryId, stockFilter, expiryFilter, sortBy, lowThreshold, expiryThreshold])

  const paged = rows.slice((page - 1) * pageSize, page * pageSize)

  const confirmDelete = () => {
    deleteProduct(deleteTarget.id)
    toast.success(`${deleteTarget.name} removed.`)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products / Medicines"
        subtitle="Manage catalogue, pricing, prescriptions, visibility and batch-wise stock."
        actions={<Link to="/products/add" className={primaryBtn}><Plus size={17} /> Add Medicine</Link>}
      />

      <Card className={`${cardClass} !p-4`}>
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search name, category or pack size..." />
          <Select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setPage(1) }}>
            <option value="">All categories</option>
            {state.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </Select>
          <Select value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(1) }}>
            <option value="all">All stock</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </Select>
          <Select value={expiryFilter} onChange={(event) => { setExpiryFilter(event.target.value); setPage(1) }}>
            <option value="all">All expiry</option>
            <option value="expired">Expired</option>
            <option value="near">Near expiry</option>
            <option value="ok">Healthy</option>
          </Select>
          <Select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="name">Sort: Name</option>
            <option value="price">Sort: Price</option>
            <option value="stock">Sort: Stock</option>
            <option value="expiry">Sort: Expiry</option>
          </Select>
        </div>
      </Card>

      <Card className={`${cardClass} overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50/80">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Category</th>
                <th className={th}>Batch</th>
                <th className={th}>MRP</th>
                <th className={th}>Price</th>
                <th className={th}>Stock</th>
                <th className={th}>Expiry</th>
                <th className={th}>Rx</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((product) => {
                const batchCount = state.batches.filter((batch) => batch.productId === product.id).length
                const low = product.stock > 0 && product.stock <= lowThreshold
                return (
                  <tr key={product.id} className="transition hover:bg-emerald-50/40">
                    <td className={td}>
                      <div className="flex items-center gap-3">
                        <Avatar name={product.name} image={product.image} className="h-10 w-10 rounded-xl" />
                        <div>
                          <p className="font-bold text-slate-900">{product.name}</p>
                          <p className="text-xs text-slate-500">{product.packSize}</p>
                        </div>
                      </div>
                    </td>
                    <td className={td}>{product.categoryName}</td>
                    <td className={td}><Badge tone="blue">{batchCount} batch{batchCount === 1 ? '' : 'es'}</Badge></td>
                    <td className={td}>{inr(product.mrp)}</td>
                    <td className={`${td} font-extrabold text-slate-900`}>{inr(product.sellingPrice)}</td>
                    <td className={td}><Badge tone={product.stock <= 0 ? 'red' : low ? 'amber' : 'green'}>{product.stock}</Badge></td>
                    <td className={td}>
                      <div>{formatDate(product.nextExpiry)}</div>
                      <div className={`text-xs ${product.expiryDays !== null && product.expiryDays < 0 ? 'font-semibold text-red-500' : 'text-slate-500'}`}>
                        {product.expiryDays === null ? '—' : product.expiryDays < 0 ? `${Math.abs(product.expiryDays)}d ago` : `${product.expiryDays}d left`}
                      </div>
                    </td>
                    <td className={td}>{product.prescriptionRequired ? <Badge tone="amber">Rx</Badge> : <Badge tone="green">OTC</Badge>}</td>
                    <td className={td}><Badge tone={statusTone(product.status)}>{titleCase(product.status)}</Badge></td>
                    <td className={td}>
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          title="View"
                          aria-label="View product"
                          className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/products/${product.id}/edit`}
                          title="Edit"
                          aria-label="Edit product"
                          className="rounded-xl bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                        >
                          <Edit3 size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleProductStatus(product.id)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                        >
                          {product.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          title="Delete"
                          aria-label="Delete product"
                          className="rounded-xl bg-red-50 p-2 text-red-500 transition hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {!paged.length && <div className="p-6"><EmptyState title="No medicines found" message="Try changing filters or add a new medicine." action={<Link to="/products/add" className={primaryBtn}><Pill size={16} /> Add Medicine</Link>} /></div>}
        <div className="border-t border-slate-100 bg-slate-50/40 p-4"><Pagination page={page} pageSize={pageSize} total={rows.length} onPage={setPage} /></div>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete medicine?"
        message={`This will remove ${deleteTarget?.name || 'this product'} and its batch records from the catalogue.`}
        confirmLabel="Delete"
      />
    </div>
  )
}