import { Router } from 'express'
import { Product } from '../models/Product.js'
import { Batch } from '../models/Batch.js'
import { StockMovement } from '../models/StockMovement.js'
import { Category } from '../models/Category.js'
import { asyncHandler, AppError, serializeProduct, serializeBatch, productStock, toId, isValidObjectId } from '../utils/helpers.js'
import { optionalAuth, staffOnly, adminOnly } from '../middleware/auth.js'

const router = Router()

const productFilter = (query = {}) => {
  const filter = {}
  if (query.categoryId) filter.categoryId = query.categoryId
  if (query.category) filter.categoryId = query.category
  if (query.status) filter.status = query.status
  if (query.visible !== undefined) filter.visible = query.visible === 'true' || query.visible === true
  if (query.featured !== undefined) filter.featured = query.featured === 'true' || query.featured === true
  if (query.bestseller !== undefined) filter.bestseller = query.bestseller === 'true' || query.bestseller === true
  if (query.prescriptionRequired !== undefined) filter.prescriptionRequired = query.prescriptionRequired === 'true' || query.prescriptionRequired === true
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.sellingPrice = {}
    if (query.minPrice !== undefined) filter.sellingPrice.$gte = Number(query.minPrice)
    if (query.maxPrice !== undefined) filter.sellingPrice.$lte = Number(query.maxPrice)
  }
  if (query.q) {
    const rx = new RegExp(String(query.q).trim(), 'i')
    filter.$or = [{ name: rx }, { brand: rx }, { composition: rx }, { sku: rx }, { barcode: rx }]
  }
  return filter
}

const loadStockMap = async (productIds) => {
  const batches = await Batch.find({ productId: { $in: productIds }, status: 'active' }).lean()
  const map = new Map()
  for (const id of productIds) map.set(String(id), 0)
  for (const batch of batches) {
    const pid = String(batch.productId)
    map.set(pid, (map.get(pid) || 0) + productStock([batch], pid))
  }
  return map
}

const sortProducts = (list, sort = 'featured') => {
  const copy = [...list]
  switch (sort) {
    case 'price-asc': return copy.sort((a, b) => (a.sellingPrice || 0) - (b.sellingPrice || 0))
    case 'price-desc': return copy.sort((a, b) => (b.sellingPrice || 0) - (a.sellingPrice || 0))
    case 'name': return copy.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    case 'rating': return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    case 'newest': return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    default: return copy.sort((a, b) => Number(b.featured) - Number(a.featured) || (b.reviews || 0) - (a.reviews || 0))
  }
}

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const isStaff = req.user && ['admin', 'staff'].includes(req.user.role)
  const filter = productFilter(req.query)
  if (!isStaff) {
    filter.status = 'active'
    filter.visible = true
  }
  let products = await Product.find(filter).lean()
  const ids = products.map((p) => p._id)
  const stockMap = await loadStockMap(ids)

  if (!isStaff) {
    if (req.query.inStock === 'true' || req.query.inStockOnly === 'true') {
      products = products.filter((p) => (stockMap.get(String(p._id)) || 0) > 0)
    }
  }
  products = sortProducts(products, req.query.sort)
  const serialized = products.map((p) => serializeProduct(p, { customer: !isStaff, stock: stockMap.get(String(p._id)) || 0 }))
  res.json(serialized)
}))

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid product id', 400)
  const product = await Product.findById(req.params.id).lean()
  if (!product) throw new AppError('Product not found', 404)
  const isStaff = req.user && ['admin', 'staff'].includes(req.user.role)
  if (!isStaff && (product.status !== 'active' || product.visible === false)) throw new AppError('Product not found', 404)
  const stockMap = await loadStockMap([product._id])
  res.json(serializeProduct(product, { customer: !isStaff, stock: stockMap.get(String(product._id)) || 0 }))
}))

const cleanTags = (tags) => {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean)
  return String(tags || '').split(',').map((t) => t.trim()).filter(Boolean)
}

const productPayload = (body = {}) => {
  const payload = {}
  const fields = ['name', 'brand', 'manufacturer', 'type', 'packSize', 'sku', 'barcode', 'composition', 'description', 'schedule']
  for (const field of fields) if (body[field] !== undefined) payload[field] = body[field]
  const numeric = ['purchasePrice', 'mrp', 'sellingPrice', 'gstRate', 'discount', 'rating', 'reviews']
  for (const field of numeric) if (body[field] !== undefined) payload[field] = Number(body[field]) || 0
  if (body.categoryId !== undefined) payload.categoryId = body.categoryId || null
  if (body.tags !== undefined) payload.tags = cleanTags(body.tags)
  if (body.image !== undefined) payload.image = body.image || ''
  if (body.images !== undefined) payload.images = Array.isArray(body.images) ? body.images : body.image ? [body.image] : []
  for (const field of ['prescriptionRequired', 'featured', 'homepageDisplay', 'bestseller', 'visible']) {
    if (body[field] !== undefined) payload[field] = Boolean(body[field])
  }
  if (body.status !== undefined) payload.status = body.status
  return payload
}

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const payload = productPayload(req.body)
  if (!payload.name) throw new AppError('Product name is required', 400)
  if (payload.categoryId && !isValidObjectId(payload.categoryId)) throw new AppError('Invalid category', 400)
  if (payload.image && !payload.images?.length) payload.images = [payload.image]
  const product = await Product.create(payload)

  const quantity = Number(req.body.quantity) || 0
  if (quantity > 0) {
    const batch = await Batch.create({
      productId: product._id,
      batchNumber: req.body.batchNumber || `BATCH-${Date.now().toString(36).toUpperCase()}`,
      manufacturer: req.body.manufacturer || product.manufacturer || '',
      mfgDate: req.body.mfgDate || new Date(),
      expiryDate: req.body.expiryDate,
      purchasePrice: Number(req.body.purchasePrice ?? product.purchasePrice) || 0,
      mrp: Number(req.body.mrp ?? product.mrp) || 0,
      quantity,
      receivedQuantity: quantity,
      minStock: Number(req.body.minStock) || 0,
      supplierId: req.body.supplierId || undefined,
      purchaseRef: req.body.purchaseRef || '',
      status: 'active',
    })
    await StockMovement.create({ type: 'in', productId: product._id, batchId: batch._id, quantity, reason: 'Opening stock', reference: batch.batchNumber })
  }
  res.status(201).json(serializeProduct(product))
}))

const updateProduct = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid product id', 400)
  const product = await Product.findById(req.params.id)
  if (!product) throw new AppError('Product not found', 404)
  const payload = productPayload(req.body)
  if (payload.categoryId && !isValidObjectId(payload.categoryId)) throw new AppError('Invalid category', 400)
  Object.assign(product, payload)
  await product.save()
  res.json(serializeProduct(product))
})

router.patch('/:id', staffOnly, updateProduct)
router.put('/:id', staffOnly, updateProduct)

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid product id', 400)
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) throw new AppError('Product not found', 404)
  await Batch.deleteMany({ productId: product._id })
  res.json({ message: 'Product deleted' })
}))

export default router
