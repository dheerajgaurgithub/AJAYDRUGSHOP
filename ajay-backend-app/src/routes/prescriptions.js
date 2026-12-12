import { Router } from 'express'
import { Prescription } from '../models/Prescription.js'
import { Order } from '../models/Order.js'
import { Customer } from '../models/Customer.js'
import { asyncHandler, AppError, serializePrescription, isValidObjectId, toId, notifyStaff } from '../utils/helpers.js'
import { optionalAuth, staffOnly, customerOnly } from '../middleware/auth.js'
import { uploadAny } from '../middleware/upload.js'

const router = Router()

const findPrescription = async (id) => {
  if (isValidObjectId(id)) {
    const byId = await Prescription.findById(id)
    if (byId) return byId
  }
  return Prescription.findOne({ _id: id })
}

router.post('/', customerOnly, uploadAny, asyncHandler(async (req, res) => {
  const file = req.files?.[0] || req.file
  const { orderId, customerName, documentName, documentType } = req.body || {}
  let customer = await Customer.findOne({ userId: req.user._id })
  let order = null
  if (orderId) {
    order = await Order.findOne({ orderNumber: orderId })
    if (!order) throw new AppError('Order not found', 404)
    const owns = String(order.userId) === String(req.user._id) || (customer && String(order.customerId) === String(customer._id))
    if (!owns) throw new AppError('Order not found', 404)
    if (order.prescriptionId) throw new AppError('A prescription is already linked to this order', 409)
  }
  const prescription = await Prescription.create({
    orderId: order?.orderNumber || orderId || '',
    customerId: customer?._id,
    userId: req.user._id,
    customerName: customerName || customer?.name || req.user.name || '',
    documentName: documentName || file?.originalname || '',
    documentType: documentType || file?.mimetype || '',
    filePath: file ? `/${file.path.replace(/\\/g, '/')}` : '',
    status: 'pending_review',
    uploadedAt: new Date(),
  })
  if (order) {
    order.prescriptionId = prescription._id
    if (order.status === 'prescription_required') {
      // keep status until pharmacist verifies
    }
    await order.save()
  }
  await notifyStaff({ type: 'prescription', title: 'Prescription uploaded', message: `${prescription._id} was uploaded${order ? ` for ${order.orderNumber}` : ''}.`, link: '/prescriptions' })
  res.status(201).json(serializePrescription(prescription, { customer: true }))
}))

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.user && ['admin', 'staff'].includes(req.user.role)) {
    if (req.query.status) filter.status = req.query.status
    if (req.query.orderId) filter.orderId = req.query.orderId
    if (req.query.customerId) filter.customerId = req.query.customerId
    if (req.query.q) {
      const rx = new RegExp(String(req.query.q), 'i')
      filter.$or = [{ orderId: rx }, { customerName: rx }, { documentName: rx }]
    }
  } else if (req.user?.role === 'customer') {
    const customer = await Customer.findOne({ userId: req.user._id }).select('_id').lean()
    filter.$or = [{ userId: req.user._id }, ...(customer ? [{ customerId: customer._id }] : [])]
  } else {
    throw new AppError('Authentication required', 401)
  }
  const prescriptions = await Prescription.find(filter).sort({ uploadedAt: -1 }).limit(Number(req.query.limit) || 200).lean()
  res.json(prescriptions.map((p) => serializePrescription(p, { customer: !req.user || req.user.role === 'customer' })))
}))

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const prescription = await findPrescription(req.params.id)
  if (!prescription) throw new AppError('Prescription not found', 404)
  if (req.user?.role === 'customer') {
    const customer = await Customer.findOne({ userId: req.user._id }).select('_id').lean()
    const owns = String(prescription.userId) === String(req.user._id) || (customer && String(prescription.customerId) === String(customer._id))
    if (!owns) throw new AppError('Prescription not found', 404)
  } else if (!req.user || !['admin', 'staff'].includes(req.user.role)) {
    throw new AppError('Authentication required', 401)
  }
  res.json(serializePrescription(prescription, { customer: req.user?.role === 'customer' }))
}))

router.patch('/:id', staffOnly, asyncHandler(async (req, res) => {
  const prescription = await findPrescription(req.params.id)
  if (!prescription) throw new AppError('Prescription not found', 404)
  const { status, reviewerNotes } = req.body || {}
  const allowed = ['pending_review', 'under_review', 'verified', 'rejected', 'more_info_required']
  if (status && !allowed.includes(status)) throw new AppError('Invalid prescription status', 400)
  if (status) prescription.status = status
  if (reviewerNotes !== undefined) prescription.reviewerNotes = reviewerNotes
  if (status) prescription.reviewedAt = new Date()
  await prescription.save()

  if (prescription.orderId) {
    const order = await Order.findOne({ orderNumber: prescription.orderId })
    if (order && status === 'verified' && order.status === 'prescription_required') {
      order.status = 'confirmed'
      order.timeline = order.timeline || []
      order.timeline.push({ status: 'confirmed', at: new Date(), note: 'Prescription verified' })
      await order.save()
    }
  }
  await notifyStaff({ type: 'prescription', title: 'Prescription reviewed', message: `${prescription._id} was marked as ${(prescription.status || '').replace(/_/g, ' ')}.`, link: '/prescriptions' })
  res.json(serializePrescription(prescription))
}))

export default router
