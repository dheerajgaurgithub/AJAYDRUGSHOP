import { Router } from 'express'
import { Sale } from '../models/Sale.js'
import { Product } from '../models/Product.js'
import { Batch } from '../models/Batch.js'
import { StockMovement } from '../models/StockMovement.js'
import { Customer } from '../models/Customer.js'
import { Settings } from '../models/Settings.js'
import { asyncHandler, AppError, serializeSale, generateInvoiceNumber, pickFEFO, isValidObjectId, toId, notifyStaff } from '../utils/helpers.js'
import { staffOnly } from '../middleware/auth.js'

const router = Router()

const getSettings = async () => Settings.findOne({ key: 'settings' }).lean()

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.customerId) filter.customerId = req.query.customerId
  if (req.query.status) filter.status = req.query.status
  if (req.query.from || req.query.to) {
    filter.saleDate = {}
    if (req.query.from) filter.saleDate.$gte = new Date(req.query.from)
    if (req.query.to) filter.saleDate.$lte = new Date(req.query.to)
  }
  const sales = await Sale.find(filter).sort({ saleDate: -1, createdAt: -1 }).limit(Number(req.query.limit) || 200).lean()
  res.json(sales.map(serializeSale))
}))

router.get('/:id', staffOnly, asyncHandler(async (req, res) => {
  const sale = isValidObjectId(req.params.id) ? await Sale.findById(req.params.id).lean() : await Sale.findOne({ invoiceNumber: req.params.id }).lean()
  if (!sale) throw new AppError('Sale not found', 404)
  res.json(serializeSale(sale))
}))

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const body = req.body || {}
  const rawItems = Array.isArray(body.items) ? body.items : []
  if (!rawItems.length) throw new AppError('Add at least one item to the bill', 400)

  const productIds = rawItems.map((i) => i.productId || i.id).filter(Boolean)
  const products = await Product.find({ _id: { $in: productIds } }).lean()
  const productMap = new Map(products.map((p) => [String(p._id), p]))
  const batches = await Batch.find({ productId: { $in: productIds }, status: 'active' }).lean()
  const working = batches.map((b) => ({ ...b }))
  const used = new Map()

  const saleItems = []
  let subtotal = 0
  let tax = 0
  for (const raw of rawItems) {
    const product = productMap.get(String(raw.productId || raw.id))
    if (!product) throw new AppError('Invalid sale item', 400)
    const quantity = Number(raw.quantity) || 0
    if (quantity <= 0) throw new AppError(`Invalid quantity for ${product.name}`, 400)
    const current = working.map((b) => ({ ...b, quantity: Math.max(0, (Number(b.quantity) || 0) - (used.get(toId(b)) || 0)) }))
    const picked = pickFEFO(current, product._id, quantity)
    if (!picked.ok) throw new AppError(`Insufficient stock for ${product.name}`, 400)
    for (const allocation of picked.allocations) used.set(allocation.batchId, (used.get(allocation.batchId) || 0) + allocation.quantity)
    const price = Number(raw.price ?? product.sellingPrice) || 0
    const lineTotal = quantity * price
    const lineTax = lineTotal * ((Number(product.gstRate) || 0) / 100)
    subtotal += lineTotal
    tax += lineTax
    saleItems.push({
      productId: product._id,
      name: product.name,
      quantity,
      price,
      gstRate: Number(product.gstRate) || 0,
      allocations: picked.allocations.map((a) => ({ batchId: a.batchId, quantity: a.quantity, batchNumber: a.batch?.batchNumber || '' })),
    })
  }

  const discount = Math.min(Math.max(0, Number(body.discountAmount ?? body.discount) || 0), subtotal)
  const total = Math.max(0, subtotal - discount + tax)
  const settings = await getSettings()
  const invoiceNumber = await generateInvoiceNumber(settings?.operations?.invoicePrefix || 'INV-')
  const paymentMethod = body.paymentMethod || 'cash'

  const bulk = [...used.entries()].map(([batchId, qty]) => ({ updateOne: { filter: { _id: batchId }, update: { $inc: { quantity: -qty } } } }))
  if (bulk.length) await Batch.bulkWrite(bulk)
  await StockMovement.insertMany(
    saleItems.flatMap((item) =>
      (item.allocations || []).map((a) => ({
        type: 'out',
        productId: item.productId,
        batchId: a.batchId,
        quantity: a.quantity,
        reason: `POS sale ${invoiceNumber}`,
        reference: invoiceNumber,
      })),
    ),
  )

  const sale = await Sale.create({
    invoiceNumber,
    saleDate: new Date(),
    customerId: body.customerId || undefined,
    customerName: body.customerName || 'Walk-in Customer',
    items: saleItems,
    subtotal,
    discount,
    tax,
    total,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    status: 'completed',
  })
  await notifyStaff({ type: 'sale', title: 'Sale completed', message: `${invoiceNumber} generated for ₹${total}.`, link: '/sales' })
  res.status(201).json(serializeSale(sale))
}))

export default router
