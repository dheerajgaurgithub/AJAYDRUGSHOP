import { Router } from 'express'
import { Notification } from '../models/Notification.js'
import { asyncHandler, AppError, serializeNotification, isValidObjectId, syncInventoryAlerts } from '../utils/helpers.js'
import { staffOnly } from '../middleware/auth.js'

const router = Router()

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  await syncInventoryAlerts()
  const filter = {}
  if (req.query.unread === 'true') filter.read = false
  if (req.query.type) filter.type = req.query.type
  const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(Number(req.query.limit) || 100).lean()
  res.json(notifications.map(serializeNotification))
}))

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const { type, title, message, link, read } = req.body || {}
  if (!title) throw new AppError('Notification title is required', 400)
  const notification = await Notification.create({ type, title, message, link, read: Boolean(read) })
  res.status(201).json(serializeNotification(notification))
}))

router.patch('/read-all', staffOnly, asyncHandler(async (req, res) => {
  await Notification.updateMany({}, { read: true })
  res.json({ message: 'All notifications marked as read' })
}))

router.delete('/all', staffOnly, asyncHandler(async (req, res) => {
  await Notification.deleteMany({})
  res.json({ message: 'All notifications cleared' })
}))

router.patch('/:id', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid notification id', 400)
  const notification = await Notification.findById(req.params.id)
  if (!notification) throw new AppError('Notification not found', 404)
  if (req.body.read !== undefined) notification.read = Boolean(req.body.read)
  await notification.save()
  res.json(serializeNotification(notification))
}))

router.delete('/:id', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid notification id', 400)
  const notification = await Notification.findByIdAndDelete(req.params.id)
  if (!notification) throw new AppError('Notification not found', 404)
  res.json({ message: 'Notification deleted' })
}))

export default router
