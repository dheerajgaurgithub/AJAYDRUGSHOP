import { Router } from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { Batch } from '../models/Batch.js'
import { StockMovement } from '../models/StockMovement.js'
import { Prescription } from '../models/Prescription.js'
import { Customer } from '../models/Customer.js'
import { Settings } from '../models/Settings.js'
import {
  asyncHandler, AppError, serializeOrder, generateOrderNumber, pickFEFO, sellableQuantity,
  canTransitionOrder, isValidObjectId, toId, notifyStaff,
} from '../utils/helpers.js'
import { optionalAuth, staffOnly, customerOnly } from '../middleware/auth.js'

const router = Router()

const findOrder = async (id) => {
  if (isValidObjectId(id)) {
    const byId = await Order.findById(id)
    if (byId) return byId
  }
  return Order.findOne({ orderNumber: id })
}

const getSettings = async () => Settings.findOne({ key: 'settings' }).lean()

const isStaff = (req) => req.user && ['admin', 'staff'].includes(req.user.role)

const loadWorkingBatches = async (productIds) => {
  const batches = await Batch.find({ productId: { $in: productIds }, status: 'active' }).lean()
  return batches.map((b) => ({ ...b, _id: b._id, id: toId(b) }))
}

const deductStock = async (order) => {
  const productIds = order.items.map((i) => i.productId)
  const batches = await loadWorkingBatches(productIds)
  const used = new Map()
  const working = batches.map((b) => ({ ...b }))
  const allAllocations = []

  for (const item of order.items) {
    const qty = Number(item.quantity) || 0
    const current = working.map((b) => ({
      ...b,
      quantity: Math.max(0, (Number(b.quantity) || 0) - (used.get(toId(b)) || 0)),
    }))
    const picked = pickFEFO(current, item.productId, qty)
    if (!picked.ok) return { ok: false, error: `Insufficient sellable stock for ${item.name || 'an item'}.` }
    for (const allocation of picked.allocations) {
      used.set(allocation.batchId, (used.get(allocation.batchId) || 0) + allocation.quantity)
      allAllocations.push({ productId: item.productId, batchId: allocation.batchId, quantity: allocation.quantity, item })
    }
    item.allocations = picked.allocations.map((a) => ({ batchId: a.batchId, quantity: a.quantity, batchNumber: a.batch?.batchNumber || '' }))
    item.batchId = picked.allocations[0]?.batchId || item.batchId
  }

  const bulk = [...used.entries()].map(([batchId, qty]) => ({
    updateOne: { filter: { _id: batchId }, update: { $inc: { quantity: -qty } } },
  }))
  if (bulk.length) await Batch.bulkWrite(bulk)

  await StockMovement.insertMany(
    allAllocations.map((a) => ({
      type: 'out',
      productId: a.productId,
      batchId: a.batchId,
      quantity: a.quantity,
      reason: `Order ${order.orderNumber} moved forward`,
      reference: order.orderNumber,
    })),
  )
  return { ok: true }
}

const restockOrder = async (order) => {
  const movements = []
  for (const item of order.items) {
    const allocations = Array.isArray(item.allocations) && item.allocations.length
      ? item.allocations
      : item.batchId
        ? [{ batchId: toId(item.batchId), quantity: item.quantity }]
        : []
    for (const allocation of allocations) {
      if (!allocation.batchId) continue
      await Batch.findByIdAndUpdate(allocation.batchId, { $inc: { quantity: Number(allocation.quantity) || 0 } })
      movements.push({
        type: 'in',
        productId: item.productId,
        batchId: allocation.batchId,
        quantity: Number(allocation.quantity) || 0,
        reason: `Order ${order.orderNumber} cancelled and stock restored`,
        reference: order.orderNumber,
      })
    }
  }
  if (movements.length) await StockMovement.insertMany(movements)
}

const transitionOrder = async (order, nextStatus, notes = '', actor = 'admin') => {
  if (!canTransitionOrder(order.status, nextStatus)) {
    return { ok: false, error: `Cannot move order from ${order.status} to ${nextStatus}.` }
  }
  const requiresPrescription = order.items.some((item) => item.prescription)
  if (nextStatus === 'confirmed' && requiresPrescription) {
    const prescription = await Prescription.findOne({ orderId: order.orderNumber })
    if (prescription?.status !== 'verified') {
      return { ok: false, error: 'Prescription must be verified before confirming this order.' }
    }
  }

  const deductingStatuses = ['confirmed', 'processing', 'ready_for_dispatch', 'out_for_delivery', 'delivered']
  if (!order.stockDeducted && deductingStatuses.includes(nextStatus)) {
    const deducted = await deductStock(order)
    if (!deducted.ok) return deducted
    order.stockDeducted = true
  }
  if (nextStatus === 'cancelled' && order.stockDeducted) {
    await restockOrder(order)
    order.stockDeducted = false
  }

  order.status = nextStatus
  if (notes) order.notes = notes
  order.timeline = order.timeline || []
  order.timeline.push({ status: nextStatus, at: new Date(), note: notes || '' })
  if (nextStatus === 'delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid'
  order.updatedAt = new Date()
  await order.save()

  await notifyStaff({
    type: 'order',
    title: 'Order updated',
    message: `${order.orderNumber} is now ${nextStatus.replace(/_/g, ' ')}.`,
    link: `/orders/${order.orderNumber}`,
  })
  return { ok: true, order }
}

router.post('/', customerOnly, asyncHandler(async (req, res) => {
  const body = req.body || {}
  const rawItems = Array.isArray(body.items) ? body.items : []
  if (!rawItems.length) throw new AppError('Add at least one item to the order', 400)

  const productIds = rawItems.map((i) => i.productId || i.id).filter(Boolean)
  const products = await Product.find({ _id: { $in: productIds }, status: 'active', visible: true }).lean()
  const productMap = new Map(products.map((p) => [String(p._id), p]))

  const items = []
  let subtotal = 0
  let mrpTotal = 0
  let tax = 0
  let hasRx = false
  for (const raw of rawItems) {
    const product = productMap.get(String(raw.productId || raw.id))
    if (!product) throw new AppError('One or more products are unavailable', 400)
    const quantity = Number(raw.quantity ?? raw.qty) || 0
    if (quantity <= 0) throw new AppError(`Invalid quantity for ${product.name}`, 400)
    const price = Number(product.sellingPrice) || 0
    const mrp = Number(product.mrp) || 0
    const gstRate = Number(product.gstRate) || 0
    const line = price * quantity
    subtotal += line
    mrpTotal += mrp * quantity
    tax += line * (gstRate / 100)
    if (product.prescriptionRequired) hasRx = true
    items.push({
      productId: product._id,
      name: product.name,
      quantity,
      price,
      mrp,
      gstRate,
      packSize: product.packSize || '',
      prescription: Boolean(product.prescriptionRequired),
    })
  }

  const settings = await getSettings()
  const ops = settings?.operations || {}
  const freeAbove = ops.freeDeliveryAbove ?? ops.freeDeliveryMinimum ?? null
  const deliveryCharge = freeAbove !== null && subtotal >= Number(freeAbove) ? 0 : Number(ops.deliveryCharges) || 0
  const discount = Math.max(0, mrpTotal - subtotal)
  const total = subtotal + tax + deliveryCharge

  let customerId = null
  let userId = null
  let customerName = body.customerName || body.customer?.name || 'Guest Customer'
  let mobile = body.mobile || body.customer?.mobile || ''
  let email = body.email || body.customer?.email || ''

  if (req.user) {
    userId = req.user._id
    const customer = await Customer.findOne({ userId: req.user._id })
    if (customer) customerId = customer._id
    customerName = customer?.name || req.user.name || customerName
    mobile = customer?.mobile || req.user.mobile || mobile
    email = customer?.email || req.user.email || email
  }

  if (!customerId && (mobile || email)) {
    const conditions = []
    if (mobile) conditions.push({ mobile })
    if (email) conditions.push({ email })
    let customer = await Customer.findOne({ $or: conditions })
    if (!customer) {
      customer = await Customer.create({ name: customerName, mobile, email, status: 'active' })
    }
    customerId = customer._id
  }

  const orderNumber = await generateOrderNumber()
  const order = await Order.create({
    orderNumber,
    customerId,
    userId,
    customerName,
    mobile,
    email,
    deliveryAddress: body.address || body.deliveryAddress || '',
    items,
    prescriptionId: body.prescriptionId || undefined,
    status: hasRx ? 'prescription_required' : 'pending',
    paymentMethod: body.paymentMethod || 'cod',
    paymentStatus: 'pending',
    subtotal,
    mrpTotal,
    discount,
    deliveryCharge,
    tax,
    total,
    stockDeducted: false,
    notes: body.notes || '',
    timeline: [{ status: hasRx ? 'prescription_required' : 'pending', at: new Date(), note: 'Order placed' }],
  })

  if (customerId) {
    await Customer.findByIdAndUpdate(customerId, { $inc: { totalOrders: 1, totalPurchaseValue: total } })
  }
  await notifyStaff({ type: 'order', title: 'New order received', message: `${orderNumber} was placed by ${customerName}.`, link: `/orders/${orderNumber}` })

  const customerView = req.user?.role === 'customer'
  res.status(201).json(serializeOrder(order, { customer: customerView }))
}))

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const filter = {}
  if (isStaff(req)) {
    if (req.query.status) filter.status = req.query.status
    if (req.query.customerId) filter.customerId = req.query.customerId
    if (req.query.userId) filter.userId = req.query.userId
    if (req.query.q) {
      const rx = new RegExp(String(req.query.q), 'i')
      filter.$or = [{ orderNumber: rx }, { customerName: rx }, { mobile: rx }, { email: rx }]
    }
  } else if (req.user?.role === 'customer') {
    const customer = await Customer.findOne({ userId: req.user._id }).select('_id').lean()
    filter.$or = [{ userId: req.user._id }, ...(customer ? [{ customerId: customer._id }] : [])]
  } else {
    throw new AppError('Authentication required', 401)
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(Number(req.query.limit) || 200).lean()
  const customerView = !isStaff(req)
  res.json(orders.map((o) => serializeOrder(o, { customer: customerView })))
}))

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id)
  if (!order) throw new AppError('Order not found', 404)
  if (!isStaff(req)) {
    const customer = req.user?.role === 'customer' ? await Customer.findOne({ userId: req.user._id }).select('_id').lean() : null
    const owns = String(order.userId) === String(req.user?._id)
    const ownsCustomer = customer && String(order.customerId) === String(customer._id)
    if (!owns && !ownsCustomer) throw new AppError('Order not found', 404)
  }
  res.json(serializeOrder(order, { customer: !isStaff(req) }))
}))

const updateOrder = asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id)
  if (!order) throw new AppError('Order not found', 404)
  const allowed = ['customerName', 'mobile', 'email', 'deliveryAddress', 'paymentMethod', 'paymentStatus', 'notes']
  for (const field of allowed) {
    if (req.body[field] !== undefined) order[field] = req.body[field]
  }
  await order.save()
  res.json(serializeOrder(order))
})

router.patch('/:id', staffOnly, updateOrder)
router.put('/:id', staffOnly, updateOrder)

router.patch('/:id/status', staffOnly, asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id)
  if (!order) throw new AppError('Order not found', 404)
  const { status, notes } = req.body || {}
  if (!status) throw new AppError('Status is required', 400)
  const result = await transitionOrder(order, status, notes || '')
  if (!result.ok) throw new AppError(result.error, 400)
  res.json(serializeOrder(result.order))
}))

router.post('/:id/cancel', optionalAuth, asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id)
  if (!order) throw new AppError('Order not found', 404)
  if (!isStaff(req)) {
    const customer = req.user?.role === 'customer' ? await Customer.findOne({ userId: req.user._id }).select('_id').lean() : null
    const owns = String(order.userId) === String(req.user?._id) || (customer && String(order.customerId) === String(customer._id))
    if (!owns) throw new AppError('Order not found', 404)
  }
  const result = await transitionOrder(order, 'cancelled', req.body?.notes || 'Cancelled by customer')
  if (!result.ok) throw new AppError(result.error, 400)
  res.json(serializeOrder(result.order, { customer: !isStaff(req) }))
}))

router.get('/:id/track', optionalAuth, asyncHandler(async (req, res) => {
  const order = await findOrder(req.params.id)
  if (!order) throw new AppError('Order not found', 404)
  if (!isStaff(req)) {
    const customer = req.user?.role === 'customer' ? await Customer.findOne({ userId: req.user._id }).select('_id').lean() : null
    const owns = String(order.userId) === String(req.user?._id) || (customer && String(order.customerId) === String(customer._id))
    if (!owns) throw new AppError('Order not found', 404)
  }
  res.json(serializeOrder(order, { customer: true }))
}))

export default router
