import { useNavigate, useParams } from 'react-router-dom'
import { Layers, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useShop } from '../context/ShopContext'
import ProductForm from '../components/products/ProductForm'
import { PageHeader, Card } from '../components/common/ui'
import { ProductScene3D } from '../components/3d/MedicalScene'

// Shared styling
const primaryBtn =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30'
const cardClass = 'rounded-3xl border border-slate-200/70 bg-white shadow-sm'

const productKeys = [
  'name', 'manufacturer', 'categoryId', 'type', 'packSize', 'sku', 'composition', 'description',
  'purchasePrice', 'mrp', 'sellingPrice', 'gstRate', 'discount', 'prescriptionRequired', 'schedule', 'status',
  'visible', 'featured', 'homepageDisplay', 'tags', 'image', 'images',
]

const pickProduct = (data) => ({
  ...Object.fromEntries(productKeys.map((key) => [key, data[key]])),
  barcode: '',
  image: data.image || data.images?.[0] || '',
  images: Array.isArray(data.images) ? data.images : [],
})

export default function ProductFormPage({ mode = 'add' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, addProduct, updateProduct, updateBatch } = useShop()
  const isEdit = mode === 'edit'
  const product = isEdit ? state.products.find((item) => item.id === id) : null
  const primaryBatch = isEdit ? state.batches.find((batch) => batch.productId === id) : null

  if (isEdit && !product) {
    return (
      <Card className={`${cardClass} text-center`}>
        <p className="font-bold text-slate-700">Product not found.</p>
        <button type="button" className={`${primaryBtn} mt-4`} onClick={() => navigate('/products')}>Back to products</button>
      </Card>
    )
  }

  const onSubmit = async (data) => {
    if (isEdit) {
      const result = await updateProduct(product.id, pickProduct(data))
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      if (primaryBatch) {
        await updateBatch(primaryBatch.id, {
          batchNumber: data.batchNumber || primaryBatch.batchNumber,
          manufacturer: data.manufacturer || primaryBatch.manufacturer,
          mfgDate: data.mfgDate || primaryBatch.mfgDate,
          expiryDate: data.expiryDate || primaryBatch.expiryDate,
          purchasePrice: Number(data.purchasePrice) || primaryBatch.purchasePrice,
          mrp: Number(data.mrp) || primaryBatch.mrp,
          minStock: Number(data.minStock) || primaryBatch.minStock,
          purchaseRef: data.purchaseRef || primaryBatch.purchaseRef,
        })
      }
      toast.success(`${product.name} updated.`)
    } else {
      const created = await addProduct(data)
      if (!created) {
        toast.error('Could not add product.')
        return
      }
      toast.success(`${created.name} added with batch stock.`)
    }
    navigate('/products')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? `Edit ${product.name}` : 'Add New Medicine'}
        subtitle="Create a catalogue item and its first inventory batch. More batches can be added from Batch Management."
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card className={`${cardClass} sm:!p-8`}>
          <ProductForm
            initialProduct={product}
            initialBatch={primaryBatch}
            categories={state.categories}
            onSubmit={onSubmit}
            submitLabel={isEdit ? 'Update Medicine' : 'Add Medicine'}
          />
        </Card>

        <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Card className={`${cardClass} overflow-hidden !p-0`}>
            <div className="h-56 bg-gradient-to-br from-emerald-100 via-emerald-50 to-teal-50">
              <ProductScene3D compact />
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Layers size={18} /></span>
                <h3 className="text-base font-extrabold text-slate-900">Batch-wise inventory</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Stock quantity and expiry are tracked per batch so FEFO picking and expiry alerts stay accurate.
              </p>
            </div>
          </Card>

          <Card className={`${cardClass} border-amber-100 bg-amber-50/40`}>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><ShieldCheck size={18} /></span>
              <h3 className="text-base font-extrabold text-slate-900">Prescription safety</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Prescription-only medicines still require pharmacist verification before order confirmation.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}