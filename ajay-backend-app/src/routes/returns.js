import { Router } from 'express'
import { Return } from '../models/Return.js'
import { Batch } from '../models/Batch.js'
import { StockMovement } from '../models/StockMovement.js'
import { asyncHandler, AppError, serializeReturn, isValidObjectId, notifyStaff } from '../utils/helpers.js'
import { staffOnly } from '../middleware/auth.js'

const router = Router()

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.status) filter.status = req.query.status
  if (req.query.orderId) filter.orderId = req.query.orderId
  if (req.query.customerId) filter.customerId = req.query.customerId
  const returns = await Return.find(filter).sort({ requestDate: -1, createdAt: -1 }).limit(Number(req.query.limit) || 200).lean()
  res.json(returns.map(serializeReturn))
}))

router.get('/:id', staffOnly, asyncHandler(async (req, res) => {
  const record = await Return.findById(req.params.id).lean()
  if (!record) throw new AppError('Return not found', 404)
  res.json(serializeReturn(record))
}))

router.patch('/:id', staffOnly, asyncHandler(async (req, res) => {
  const record = await Return.findById(req.params.id)
  if (!record) throw new AppError('Return not found', 404)
  const { status, resolutionNotes, refundStatus } = req.body || {}
  const allowed = ['under_review', 'approved', 'rejected', 'completed']
  if (status && !allowed.includes(status)) throw new AppError('Invalid return status', 400)
  if (status) record.status = status
  if (resolutionNotes !== undefined) record.resolutionNotes = resolutionNotes
  if (refundStatus !== undefined) record.refundStatus = refundStatus
  if (status === 'completed' && !refundStatus) record.refundStatus = 'processed'
  if (status === 'rejected' && !refundStatus) record.refundStatus = 'not_required'
  await record.save()
  await notifyStaff({ type: 'return', title: 'Return updated', message: `${record._id} is now ${record.status}.`, link: '/returns' })
  res.json(serializeReturn(record))
}))

router.post('/:id/restock', staffOnly, asyncHandler(async (req, res) => {
  const record = await Return.findById(req.params.id)
  if (!record) throw new AppError('Return not found', 404)
  if (record.restocked) throw new AppError('Return has already been restocked', 400)
  if (record.batchId) {
    await Batch.findByIdAndUpdate(record.batchId, { $inc: { quantity: record.quantity } })
    await StockMovement.create({
      type: 'in',
      productId: record.productId,
      batchId: record.batchId,
      quantity: record.quantity,
      reason: `Returned stock approved for ${record._id}`,
      reference: record._id.toString(),
    })
  }
  record.restocked = true
  if (record.status !== 'completed') record.status = 'completed'
  await record.save()
  await notifyStaff({ type: 'stock', title: 'Returned stock restocked', message: `${record.productName} was added back after quality check.`, link: '/inventory' })
  res.json(serializeReturn(record))
}))

export default router
