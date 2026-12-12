import mongoose from 'mongoose'
import { Counter } from '../models/Counter.js'
import { Settings } from '../models/Settings.js'
import { Notification } from '../models/Notification.js'
import { Batch } from '../models/Batch.js'
import { Product } from '../models/Product.js'

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

export class AppError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

export const toId = (value) => (value?._id ? value._id.toString() : value ? String(value) : '')

export const isValidObjectId = (id) => mongoose.isValidObjectId(id)

export const nextCounter = async (key, start = 1) => {
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { value: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  )
  if (counter.value === 1 && start > 1) {
    counter.value = start
    await counter.save()
    return counter.value
  }
  return counter.value
}

export const generateOrderNumber = async () => {
  const n = await nextCounter('order', 1)
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return `ORD-${stamp}-${String(n).padStart(4, '0')}`
}

export const generateInvoiceNumber = async (prefix = 'INV-') => {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const n = await nextCounter(`invoice-${day}`, 1)
  return `${prefix}${day}-${String(n).padStart(2, '0')}`
}

export const generatePrescriptionId = () => `RX-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`

export const toISODate = (date = new Date()) => {
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 10)
}

const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0))

export const isExpiredBatch = (batch, today = startOfToday()) => {
  if (!batch?.expiryDate) return false
  return new Date(batch.expiryDate) < today
}

export const sellableQuantity = (batch, today = startOfToday()) => {
  if (!batch || batch.status !== 'active' || isExpiredBatch(batch, today)) return 0
  return Math.max(0, Number(batch.quantity) || 0)
}

export const productStock = (batches = [], productId, today = startOfToday()) =>
  batches
    .filter((batch) => String(batch.productId) === String(productId))
    .reduce((sum, batch) => sum + sellableQuantity(batch, today), 0)

export const pickFEFO = (batches = [], productId, requestedQty, today = startOfToday()) => {
  const qty = Number(requestedQty) || 0
  if (qty <= 0) return { ok: false, allocations: [], shortage: qty }
  const candidates = batches
    .filter((batch) => String(batch.productId) === String(productId) && sellableQuantity(batch, today) > 0)
    .sort((a, b) => new Date(a.expiryDate || 0) - new Date(b.expiryDate || 0))
  const allocations = []
  let remaining = qty
  for (const batch of candidates) {
    if (remaining <= 0) break
    const available = sellableQuantity(batch, today)
    const take = Math.min(available, remaining)
    allocations.push({ batchId: toId(batch), quantity: take, batch })
    remaining -= take
  }
  return { ok: remaining <= 0, allocations, shortage: Math.max(0, remaining) }
}

export const ORDER_TRANSITIONS = {
  pending: ['prescription_required', 'confirmed', 'cancelled'],
  prescription_required: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['ready_for_dispatch', 'cancelled'],
  ready_for_dispatch: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

export const canTransitionOrder = (from, to) => ORDER_TRANSITIONS[from]?.includes(to)

export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  prescription_required: 'Prescription Verification Required',
  confirmed: 'Confirmed',
  processing: 'Processing',
  ready_for_dispatch: 'Ready for Dispatch',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const orderStatusLabel = (status) => ORDER_STATUS_LABELS[status] || status

const stripDoc = (doc) => (doc?.toObject ? doc.toObject() : doc)

const formatAddress = (addr) => {
  if (!addr) return ''
  if (typeof addr === 'string') return addr
  const parts = [addr.house, addr.street, addr.area, addr.landmark ? `Near ${addr.landmark}` : '', addr.city, addr.state, addr.pin].filter(Boolean)
  return parts.join(', ')
}

export const serializeCategory = (doc) => {
  const c = stripDoc(doc)
  return { id: toId(c), name: c.name, slug: c.slug || '', description: c.description || '', image: c.image || '', status: c.status, order: c.order ?? 0, createdAt: c.createdAt, updatedAt: c.updatedAt }
}

export const serializeProduct = (doc, { customer = false, stock = 0 } = {}) => {
  const p = stripDoc(doc)
  const base = {
    id: toId(p),
    name: p.name,
    brand: p.brand || '',
    manufacturer: p.manufacturer || '',
    categoryId: toId(p.categoryId),
    type: p.type || 'Medicine',
    packSize: p.packSize || '',
    sku: p.sku || '',
    barcode: p.barcode || '',
    composition: p.composition || '',
    description: p.description || '',
    mrp: Number(p.mrp) || 0,
    sellingPrice: Number(p.sellingPrice) || 0,
    price: Number(p.sellingPrice) || 0,
    gstRate: Number(p.gstRate) || 0,
    discount: Number(p.discount) || 0,
    prescriptionRequired: Boolean(p.prescriptionRequired),
    prescription: Boolean(p.prescriptionRequired),
    schedule: p.schedule || 'OTC',
    status: p.status,
    visible: p.visible !== false,
    active: p.status === 'active' && p.visible !== false,
    featured: Boolean(p.featured),
    homepageDisplay: Boolean(p.homepageDisplay),
    bestseller: Boolean(p.bestseller),
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    tags: p.tags || [],
    image: p.image || '',
    images: p.images || [],
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
  if (customer) {
    return { ...base, category: toId(p.categoryId), stock: Number(stock) || 0, outOfStock: (Number(stock) || 0) <= 0 }
  }
  return { ...base, purchasePrice: Number(p.purchasePrice) || 0 }
}

export const serializeBatch = (doc) => {
  const b = stripDoc(doc)
  return {
    id: toId(b),
    productId: toId(b.productId),
    batchNumber: b.batchNumber,
    manufacturer: b.manufacturer || '',
    mfgDate: b.mfgDate,
    expiryDate: b.expiryDate,
    purchasePrice: Number(b.purchasePrice) || 0,
    mrp: Number(b.mrp) || 0,
    quantity: Number(b.quantity) || 0,
    receivedQuantity: Number(b.receivedQuantity) || 0,
    minStock: Number(b.minStock) || 0,
    supplierId: toId(b.supplierId),
    purchaseRef: b.purchaseRef || '',
    status: b.status,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  }
}

export const serializeStockMovement = (doc) => {
  const m = stripDoc(doc)
  return { id: toId(m), date: m.date, type: m.type, productId: toId(m.productId), batchId: toId(m.batchId), quantity: m.quantity, reason: m.reason || '', reference: m.reference || '', createdAt: m.createdAt }
}

const serializeOrderItem = (item, customer = false) => {
  const base = {
    productId: toId(item.productId),
    batchId: toId(item.batchId),
    name: item.name,
    quantity: item.quantity,
    price: Number(item.price) || 0,
    gstRate: Number(item.gstRate) || 0,
  }
  if (customer) {
    return { ...base, id: toId(item.productId), qty: item.quantity, mrp: Number(item.mrp) || 0, prescription: Boolean(item.prescription), packSize: item.packSize || '' }
  }
  return { ...base, mrp: Number(item.mrp) || 0, packSize: item.packSize || '', prescription: Boolean(item.prescription), allocations: item.allocations || [] }
}

export const serializeOrder = (doc, { customer = false } = {}) => {
  const o = stripDoc(doc)
  const base = {
    id: o.orderNumber,
    orderNumber: o.orderNumber,
    customerId: toId(o.customerId),
    userId: toId(o.userId),
    customerName: o.customerName,
    mobile: o.mobile || '',
    email: o.email || '',
    deliveryAddress: o.deliveryAddress,
    prescriptionId: toId(o.prescriptionId),
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    subtotal: Number(o.subtotal) || 0,
    mrpTotal: Number(o.mrpTotal) || 0,
    discount: Number(o.discount) || 0,
    deliveryCharge: Number(o.deliveryCharge) || 0,
    tax: Number(o.tax) || 0,
    total: Number(o.total) || 0,
    stockDeducted: Boolean(o.stockDeducted),
    notes: o.notes || '',
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  }
  if (customer) {
    const statusLabel = orderStatusLabel(o.status)
    return {
      ...base,
      customer: { name: o.customerName, mobile: o.mobile || '', email: o.email || '' },
      address: o.deliveryAddress,
      items: (o.items || []).map((item) => serializeOrderItem(item, true)),
      status: statusLabel,
      statusKey: o.status,
      timeline: (o.timeline?.length ? o.timeline : [{ status: o.status, at: o.createdAt }]).map((entry) => ({
        status: orderStatusLabel(entry.status),
        at: entry.at,
        note: entry.note || '',
      })),
    }
  }
  return {
    ...base,
    orderDate: o.createdAt,
    deliveryAddress: formatAddress(o.deliveryAddress),
    address: o.deliveryAddress,
    items: (o.items || []).map((item) => serializeOrderItem(item, false)),
    status: o.status,
    timeline: o.timeline || [],
  }
}

export const serializePrescription = (doc, { customer = false } = {}) => {
  const p = stripDoc(doc)
  const base = {
    id: toId(p),
    orderId: p.orderId,
    customerId: toId(p.customerId),
    userId: toId(p.userId),
    customerName: p.customerName || '',
    documentName: p.documentName || '',
    documentType: p.documentType || '',
    filePath: p.filePath || '',
    previewLabel: p.previewLabel || '',
    status: p.status,
    reviewerNotes: p.reviewerNotes || '',
    reviewedAt: p.reviewedAt,
    uploadedAt: p.uploadedAt || p.createdAt,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
  if (customer) {
    return { ...base, statusLabel: p.status.replace(/_/g, ' ') }
  }
  return base
}

export const serializeCustomer = (doc) => {
  const c = stripDoc(doc)
  return {
    id: toId(c),
    userId: toId(c.userId),
    name: c.name,
    mobile: c.mobile,
    email: c.email || '',
    registeredAt: c.registeredAt || c.createdAt,
    status: c.status,
    address: c.address || '',
    city: c.city || '',
    state: c.state || '',
    pin: c.pin || '',
    totalOrders: Number(c.totalOrders) || 0,
    totalPurchaseValue: Number(c.totalPurchaseValue) || 0,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }
}

export const serializeUser = (doc) => {
  const u = stripDoc(doc)
  return {
    id: toId(u),
    name: u.name,
    email: u.email,
    mobile: u.mobile,
    role: u.jobRole || u.role,
    authRole: u.role,
    jobRole: u.jobRole || '',
    designation: u.designation || '',
    avatar: u.avatar || '',
    permissions: u.permissions || {},
    status: u.status,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  }
}

export const serializeSale = (doc) => {
  const s = stripDoc(doc)
  return {
    id: toId(s),
    invoiceNumber: s.invoiceNumber,
    saleDate: s.saleDate,
    customerId: toId(s.customerId),
    customerName: s.customerName,
    items: (s.items || []).map((item) => ({ ...serializeOrderItem(item, false) })),
    subtotal: Number(s.subtotal) || 0,
    discount: Number(s.discount) || 0,
    tax: Number(s.tax) || 0,
    total: Number(s.total) || 0,
    paymentMethod: s.paymentMethod,
    paymentStatus: s.paymentStatus,
    status: s.status,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }
}

export const serializeReturn = (doc) => {
  const r = stripDoc(doc)
  return {
    id: toId(r),
    orderId: r.orderId,
    customerId: toId(r.customerId),
    customerName: r.customerName || '',
    productId: toId(r.productId),
    productName: r.productName || '',
    batchId: toId(r.batchId),
    quantity: Number(r.quantity) || 0,
    reason: r.reason || '',
    requestDate: r.requestDate,
    status: r.status,
    refundStatus: r.refundStatus,
    resolutionNotes: r.resolutionNotes || '',
    restocked: Boolean(r.restocked),
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }
}

export const serializeAddress = (doc) => {
  const a = stripDoc(doc)
  return {
    id: toId(a),
    label: a.label || 'Home',
    name: a.name || '',
    mobile: a.mobile || '',
    house: a.house || '',
    street: a.street || '',
    area: a.area || '',
    landmark: a.landmark || '',
    city: a.city || '',
    state: a.state || '',
    pin: a.pin || '',
    isDefault: Boolean(a.isDefault),
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  }
}

export const serializeNotification = (doc) => {
  const n = stripDoc(doc)
  return { id: toId(n), type: n.type, title: n.title, message: n.message || '', link: n.link || '', read: Boolean(n.read), createdAt: n.createdAt }
}

export const serializeSupplier = (doc) => {
  const s = stripDoc(doc)
  return { id: toId(s), name: s.name, contactName: s.contactName || '', mobile: s.mobile || '', email: s.email || '', address: s.address || '', city: s.city || '', state: s.state || '', pin: s.pin || '', gstin: s.gstin || '', status: s.status, createdAt: s.createdAt, updatedAt: s.updatedAt }
}

export const serializePurchase = (doc) => {
  const p = stripDoc(doc)
  return {
    id: toId(p),
    purchaseRef: p.purchaseRef,
    invoiceNumber: p.invoiceNumber || '',
    supplierId: toId(p.supplierId),
    productId: toId(p.productId),
    batchId: toId(p.batchId),
    productName: p.productName || '',
    batchNumber: p.batchNumber || '',
    quantity: Number(p.quantity) || 0,
    purchaseRate: Number(p.purchaseRate) || 0,
    mrp: Number(p.mrp) || 0,
    gstRate: Number(p.gstRate) || 0,
    purchaseDate: p.purchaseDate,
    totalAmount: Number(p.totalAmount) || 0,
    status: p.status,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }
}

// --- Platform alert preferences (Settings > Platform) ---
const ALERT_FLAG_BY_TYPE = {
  prescription: 'prescriptionAlerts',
  expiry: 'expiryAlerts',
}

export const platformAllowsNotification = async (type) => {
  const flag = ALERT_FLAG_BY_TYPE[type]
  if (!flag) return true
  const settings = await Settings.findOne({ key: 'settings' }).select('platform').lean()
  const value = settings?.platform?.[flag]
  return value === undefined ? true : Boolean(value)
}

export const notifyStaff = async ({ type = 'system', title, message = '', link = '' }) => {
  if (!title) return null
  if (!(await platformAllowsNotification(type))) return null
  return Notification.create({ type, title, message, link })
}

const daysUntilDate = (date, today = startOfToday()) =>
  Math.ceil((new Date(date).getTime() - today.getTime()) / 86400000)

export const syncInventoryAlerts = async () => {
  const settings = await Settings.findOne({ key: 'settings' }).lean()
  const platform = settings?.platform || {}
  const ops = settings?.operations || {}
  const lowStockThreshold = Number(ops.lowStockThreshold ?? 20)
  const expiryWindow = Number(ops.expiryAlertThresholdDays ?? 90)

  const batches = await Batch.find({ status: 'active' }).lean()
  if (!batches.length) return
  const productIds = [...new Set(batches.map((b) => String(b.productId)))]
  const products = await Product.find({ _id: { $in: productIds } }).select('name').lean()
  const nameMap = new Map(products.map((p) => [String(p._id), p.name]))

  const since = new Date(Date.now() - 86400000)
  const alerts = []
  for (const batch of batches) {
    const qty = sellableQuantity(batch)
    if (qty <= 0) continue
    const name = nameMap.get(String(batch.productId)) || 'Product'
    const minLevel = Number(batch.minStock) || lowStockThreshold
    if (qty <= minLevel && platform.lowStockAlerts !== false) {
      alerts.push({
        type: 'stock',
        title: `Low stock: ${name}`,
        message: `Batch ${batch.batchNumber} has ${qty} unit(s) left (minimum ${minLevel}).`,
        link: '/inventory/low-stock',
      })
    }
    if (batch.expiryDate && platform.expiryAlerts !== false) {
      const days = daysUntilDate(batch.expiryDate)
      if (days >= 0 && days <= expiryWindow) {
        alerts.push({
          type: 'expiry',
          title: `Expiring soon: ${name}`,
          message: `Batch ${batch.batchNumber} expires in ${days} day(s) (${new Date(batch.expiryDate).toISOString().slice(0, 10)}).`,
          link: '/inventory/expiring',
        })
      }
    }
  }

  for (const alert of alerts) {
    const recent = await Notification.exists({ title: alert.title, createdAt: { $gte: since } })
    if (!recent) await Notification.create(alert)
  }
}

export const serializeSettings = (doc) => {
  const s = stripDoc(doc) || {}
  return { id: toId(s), key: s.key || 'settings', shop: s.shop || {}, business: s.business || {}, operations: s.operations || {}, platform: s.platform || {}, updatedAt: s.updatedAt || s.createdAt }
}

export const serializeWebsite = (doc) => {
  const w = stripDoc(doc) || {}
  return {
    id: toId(w),
    key: w.key || 'website',
    announcement: w.announcement || '',
    hero: w.hero || {},
    banners: w.banners || [],
    featuredProductIds: (w.featuredProductIds || []).map(toId),
    popularCategoryIds: (w.popularCategoryIds || []).map(toId),
    showAnnouncement: w.showAnnouncement !== false,
    showHero: w.showHero !== false,
    updatedAt: w.updatedAt || w.createdAt,
  }
}
