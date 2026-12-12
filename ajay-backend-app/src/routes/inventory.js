import { Router } from 'express'
import { Batch } from '../models/Batch.js'
import { Product } from '../models/Product.js'
import { StockMovement } from '../models/StockMovement.js'
import { Supplier } from '../models/Supplier.js'
import { Purchase } from '../models/Purchase.js'
import { Settings } from '../models/Settings.js'
import {
  asyncHandler, AppError, serializeBatch, serializeStockMovement, serializeSupplier, serializePurchase,
  sellableQuantity, isValidObjectId, toId, notifyStaff,
} from '../utils/helpers.js'
import { staffOnly } from '../middleware/auth.js'

const router = Router()

const getSettings = async () => Settings.findOne({ key: 'settings' }).lean()

const attachProductNames = async (batches) => {
  const ids = [...new Set(batches.map((b) => String(b.productId)).filter(Boolean))]
  const products = await Product.find({ _id: { $in: ids } }).select('name sku packSize').lean()
  const map = new Map(products.map((p) => [String(p._id), p]))
  return batches.map((b) => ({ ...serializeBatch(b), productName: map.get(String(b.productId))?.name || '', productSku: map.get(String(b.productId))?.sku || '', sellableQuantity: sellableQuantity(b) }))
}

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.productId) filter.productId = req.query.productId
  if (req.query.status) filter.status = req.query.status
  if (req.query.q) filter.batchNumber = new RegExp(String(req.query.q), 'i')
  const batches = await Batch.find(filter).sort({ createdAt: -1 }).lean()
  res.json(await attachProductNames(batches))
}))

router.get('/movements', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.productId) filter.productId = req.query.productId
  if (req.query.batchId) filter.batchId = req.query.batchId
  if (req.query.type) filter.type = req.query.type
  if (req.query.reference) filter.reference = req.query.reference
  if (req.query.from || req.query.to) {
    filter.date = {}
    if (req.query.from) filter.date.$gte = new Date(req.query.from)
    if (req.query.to) filter.date.$lte = new Date(req.query.to)
  }
  const movements = await StockMovement.find(filter).sort({ date: -1 }).limit(Number(req.query.limit) || 200).lean()
  res.json(movements.map(serializeStockMovement))
}))

router.get('/low-stock', staffOnly, asyncHandler(async (req, res) => {
  const settings = await getSettings()
  const threshold = Number(req.query.threshold ?? settings?.operations?.lowStockThreshold ?? 20)
  const batches = await Batch.find({ status: 'active' }).lean()
  const low = batches.filter((b) => sellableQuantity(b) <= threshold)
  res.json(await attachProductNames(low))
}))

router.get('/expiring', staffOnly, asyncHandler(async (req, res) => {
  const settings = await getSettings()
  const days = Number(req.query.days ?? settings?.operations?.expiryAlertThresholdDays ?? 90)
  const until = new Date(Date.now() + days * 86400000)
  const batches = await Batch.find({ status: 'active', expiryDate: { $lte: until } }).sort({ expiryDate: 1 }).lean()
  res.json(await attachProductNames(batches))
}))

router.get('/suppliers', staffOnly, asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find({}).sort({ name: 1 }).lean()
  res.json(suppliers.map(serializeSupplier))
}))

router.get('/purchases', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.supplierId) filter.supplierId = req.query.supplierId
  if (req.query.productId) filter.productId = req.query.productId
  if (req.query.status) filter.status = req.query.status
  const purchases = await Purchase.find(filter).sort({ purchaseDate: -1, createdAt: -1 }).lean()
  res.json(purchases.map(serializePurchase))
}))

router.get('/:id', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid batch id', 400)
  const batch = await Batch.findById(req.params.id).lean()
  if (!batch) throw new AppError('Batch not found', 404)
  res.json((await attachProductNames([batch]))[0])
}))

const batchPayload = (body = {}) => {
  const out = {}
  const strings = ['batchNumber', 'manufacturer', 'purchaseRef']
  for (const f of strings) if (body[f] !== undefined) out[f] = String(body[f] || '')
  const nums = ['purchasePrice', 'mrp', 'quantity', 'receivedQuantity', 'minStock']
  for (const f of nums) if (body[f] !== undefined) out[f] = Number(body[f]) || 0
  if (body.productId !== undefined) out.productId = body.productId
  if (body.mfgDate !== undefined) out.mfgDate = body.mfgDate ? new Date(body.mfgDate) : undefined
  if (body.expiryDate !== undefined) out.expiryDate = body.expiryDate ? new Date(body.expiryDate) : undefined
  if (body.supplierId !== undefined) out.supplierId = body.supplierId || undefined
  if (body.status !== undefined) out.status = body.status
  return out
}

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const data = batchPayload(req.body)
  if (!data.productId || !isValidObjectId(data.productId)) throw new AppError('Valid productId is required', 400)
  const product = await Product.findById(data.productId)
  if (!product) throw new AppError('Product not found', 404)
  if (!data.batchNumber) data.batchNumber = `BATCH-${Date.now().toString(36).toUpperCase()}`
  data.quantity = Number(data.quantity) || 0
  data.receivedQuantity = data.receivedQuantity ?? data.quantity
  const batch = await Batch.create(data)
  if (batch.quantity > 0) {
    await StockMovement.create({ type: 'in', productId: batch.productId, batchId: batch._id, quantity: batch.quantity, reason: 'Batch received', reference: batch.batchNumber })
  }
  res.status(201).json((await attachProductNames([batch.toObject()]))[0])
}))

const updateBatch = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid batch id', 400)
  const batch = await Batch.findById(req.params.id)
  if (!batch) throw new AppError('Batch not found', 404)
  const data = batchPayload(req.body)
  if (data.productId && !isValidObjectId(data.productId)) throw new AppError('Invalid productId', 400)
  const oldQty = batch.quantity
  Object.assign(batch, data)
  await batch.save()
  if (data.quantity !== undefined && Number(data.quantity) !== oldQty) {
    const delta = Number(data.quantity) - oldQty
    await StockMovement.create({
      type: delta >= 0 ? 'in' : 'out',
      productId: batch.productId,
      batchId: batch._id,
      quantity: Math.abs(delta),
      reason: 'Batch quantity updated',
      reference: batch.batchNumber,
    })
  }
  res.json((await attachProductNames([batch.toObject()]))[0])
})

router.patch('/:id', staffOnly, updateBatch)
router.put('/:id', staffOnly, updateBatch)

router.post('/:id/adjust', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid batch id', 400)
  const batch = await Batch.findById(req.params.id)
  if (!batch) throw new AppError('Batch not found', 404)
  const delta = Number(req.body.delta ?? req.body.quantity ?? 0)
  const reason = req.body.reason || 'Manual stock adjustment'
  batch.quantity = Math.max(0, (Number(batch.quantity) || 0) + delta)
  await batch.save()
  await StockMovement.create({
    type: delta >= 0 ? 'in' : 'out',
    productId: batch.productId,
    batchId: batch._id,
    quantity: Math.abs(delta),
    reason,
    reference: `ADJ-${Date.now().toString(36).toUpperCase()}`,
  })
  res.json((await attachProductNames([batch.toObject()]))[0])
}))

router.delete('/:id', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid batch id', 400)
  const batch = await Batch.findByIdAndDelete(req.params.id)
  if (!batch) throw new AppError('Batch not found', 404)
  res.json({ message: 'Batch deleted' })
}))

// Suppliers
const supplierPayload = (body = {}) => {
  const out = {}
  for (const f of ['name', 'contactName', 'mobile', 'email', 'address', 'city', 'state', 'pin', 'gstin']) if (body[f] !== undefined) out[f] = body[f]
  if (body.status !== undefined) out.status = body.status
  return out
}

router.post('/suppliers', staffOnly, asyncHandler(async (req, res) => {
  const data = supplierPayload(req.body)
  if (!data.name) throw new AppError('Supplier name is required', 400)
  const supplier = await Supplier.create(data)
  res.status(201).json(serializeSupplier(supplier))
}))

router.patch('/suppliers/:id', staffOnly, asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id)
  if (!supplier) throw new AppError('Supplier not found', 404)
  Object.assign(supplier, supplierPayload(req.body))
  await supplier.save()
  res.json(serializeSupplier(supplier))
}))

router.delete('/suppliers/:id', staffOnly, asyncHandler(async (req, res) => {
  const used = await Batch.exists({ supplierId: req.params.id }) || await Purchase.exists({ supplierId: req.params.id })
  if (used) throw new AppError('Supplier has purchase or batch history and cannot be deleted.', 400)
  const supplier = await Supplier.findByIdAndDelete(req.params.id)
  if (!supplier) throw new AppError('Supplier not found', 404)
  res.json({ message: 'Supplier deleted' })
}))

// Purchases
router.post('/purchases', staffOnly, asyncHandler(async (req, res) => {
  const { productId, supplierId, quantity, purchaseRate, mrp, gstRate, batchNumber, purchaseRef, invoiceNumber, purchaseDate, manufacturer, mfgDate, expiryDate, minStock } = req.body || {}
  const product = await Product.findById(productId)
  if (!product) throw new AppError('Product not found', 404)
  const qty = Number(quantity) || 0
  const rate = Number(purchaseRate ?? purchaseRate) || 0
  if (qty <= 0 || rate < 0) throw new AppError('Quantity and purchase rate are required', 400)
  const ref = purchaseRef || `PUR-${Date.now().toString(36).toUpperCase()}`
  const duplicate = await Purchase.findOne({ $or: [{ purchaseRef: ref }, ...(invoiceNumber ? [{ invoiceNumber }] : [])] })
  if (duplicate) throw new AppError('Duplicate purchase reference or invoice number', 409)
  const gst = Number(gstRate ?? product.gstRate) || 0
  const taxable = qty * rate
  const totalAmount = taxable + taxable * (gst / 100)
  const bn = batchNumber || `BATCH-${Date.now().toString(36).toUpperCase()}`

  let batch = await Batch.findOne({ productId: product._id, batchNumber: bn })
  if (batch) {
    batch.quantity = (Number(batch.quantity) || 0) + qty
    batch.receivedQuantity = (Number(batch.receivedQuantity) || 0) + qty
    await batch.save()
  } else {
    batch = await Batch.create({
      productId: product._id,
      batchNumber: bn,
      manufacturer: manufacturer || product.manufacturer || '',
      mfgDate: mfgDate || new Date(),
      expiryDate,
      purchasePrice: rate,
      mrp: Number(mrp ?? product.mrp) || product.mrp,
      quantity: qty,
      receivedQuantity: qty,
      minStock: Number(minStock) || 0,
      supplierId: supplierId || undefined,
      purchaseRef: ref,
      status: 'active',
    })
  }

  const purchase = await Purchase.create({
    purchaseRef: ref,
    invoiceNumber: invoiceNumber || '',
    supplierId: supplierId || undefined,
    productId: product._id,
    batchId: batch._id,
    productName: product.name,
    batchNumber: bn,
    quantity: qty,
    purchaseRate: rate,
    mrp: Number(mrp ?? product.mrp) || product.mrp,
    gstRate: gst,
    purchaseDate: purchaseDate || new Date(),
    totalAmount,
    status: 'received',
  })
  await StockMovement.create({ type: 'in', productId: product._id, batchId: batch._id, quantity: qty, reason: `Purchase ${ref}`, reference: ref })
  await notifyStaff({ type: 'stock', title: 'Purchase added', message: `${qty} units of ${product.name} were added to stock.`, link: '/inventory' })
  res.status(201).json(serializePurchase(purchase))
}))

router.get('/purchases/:id', staffOnly, asyncHandler(async (req, res) => {
  const purchase = await Purchase.findById(req.params.id).lean()
  if (!purchase) throw new AppError('Purchase not found', 404)
  res.json(serializePurchase(purchase))
}))

export default router
