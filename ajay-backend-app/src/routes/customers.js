import { Router } from 'express'
import { Customer } from '../models/Customer.js'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'
import { asyncHandler, AppError, serializeCustomer, isValidObjectId } from '../utils/helpers.js'
import { staffOnly, customerOnly, adminOnly } from '../middleware/auth.js'

const router = Router()

const payload = (body = {}) => {
  const out = {}
  for (const f of ['name', 'mobile', 'email', 'address', 'city', 'state', 'pin']) if (body[f] !== undefined) out[f] = body[f]
  if (body.status !== undefined) out.status = body.status
  return out
}

router.get('/me', customerOnly, asyncHandler(async (req, res) => {
  let customer = await Customer.findOne({ userId: req.user._id })
  if (!customer) {
    customer = await Customer.create({ userId: req.user._id, name: req.user.name, mobile: req.user.mobile, email: req.user.email, status: 'active' })
  }
  res.json(serializeCustomer(customer))
}))

const updateMe = asyncHandler(async (req, res) => {
  let customer = await Customer.findOne({ userId: req.user._id })
  if (!customer) customer = await Customer.create({ userId: req.user._id, name: req.user.name, mobile: req.user.mobile, email: req.user.email })
  const data = payload(req.body)
  Object.assign(customer, data)
  await customer.save()
  res.json(serializeCustomer(customer))
})

router.put('/me', customerOnly, updateMe)
router.patch('/me', customerOnly, updateMe)

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  const filter = {}
  if (req.query.status) filter.status = req.query.status
  if (req.query.q) {
    const rx = new RegExp(String(req.query.q), 'i')
    filter.$or = [{ name: rx }, { mobile: rx }, { email: rx }]
  }
  const customers = await Customer.find(filter).sort({ createdAt: -1 }).limit(Number(req.query.limit) || 500).lean()
  res.json(customers.map(serializeCustomer))
}))

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const data = payload(req.body)
  if (!data.name) throw new AppError('Customer name is required', 400)
  if (data.userId && isValidObjectId(data.userId)) {
    const user = await User.findById(data.userId)
    if (user) {
      data.name = data.name || user.name
      data.mobile = data.mobile || user.mobile
      data.email = data.email || user.email
    }
  }
  const customer = await Customer.create(data)
  res.status(201).json(serializeCustomer(customer))
}))

router.get('/:id', staffOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid customer id', 400)
  const customer = await Customer.findById(req.params.id).lean()
  if (!customer) throw new AppError('Customer not found', 404)
  res.json(serializeCustomer(customer))
}))

const updateCustomer = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid customer id', 400)
  const customer = await Customer.findById(req.params.id)
  if (!customer) throw new AppError('Customer not found', 404)
  Object.assign(customer, payload(req.body))
  await customer.save()
  res.json(serializeCustomer(customer))
})

router.patch('/:id', staffOnly, updateCustomer)
router.put('/:id', staffOnly, updateCustomer)

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid customer id', 400)
  const orders = await Order.countDocuments({ customerId: req.params.id })
  if (orders > 0) throw new AppError('Customer has order history and cannot be deleted.', 400)
  const customer = await Customer.findByIdAndDelete(req.params.id)
  if (!customer) throw new AppError('Customer not found', 404)
  res.json({ message: 'Customer deleted' })
}))

export default router
