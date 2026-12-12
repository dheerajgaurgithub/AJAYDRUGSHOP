import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { asyncHandler, AppError, serializeUser } from '../utils/helpers.js'
import { staffOnly, adminOnly } from '../middleware/auth.js'

const router = Router()

const staffFilter = { role: { $in: ['admin', 'staff'] } }

const payload = (body = {}) => {
  const out = {}
  for (const f of ['name', 'mobile', 'email', 'jobRole', 'designation', 'avatar']) if (body[f] !== undefined) out[f] = body[f]
  if (body.role !== undefined && body.jobRole === undefined) out.jobRole = body.role
  if (body.permissions !== undefined) out.permissions = body.permissions
  if (body.status !== undefined) out.status = body.status
  return out
}

router.get('/', staffOnly, asyncHandler(async (req, res) => {
  const users = await User.find(staffFilter).sort({ createdAt: -1 }).lean()
  res.json(users.map(serializeUser))
}))

router.post('/', adminOnly, asyncHandler(async (req, res) => {
  const { password, ...rest } = req.body || {}
  const data = payload(rest)
  if (!data.name) throw new AppError('Name is required', 400)
  if (!data.email) throw new AppError('Email is required', 400)
  if (!data.mobile) throw new AppError('Mobile is required', 400)
  if (!password || String(password).length < 8) throw new AppError('Password must be at least 8 characters', 400)
  const exists = await User.findOne({ $or: [{ email: String(data.email).toLowerCase() }, { mobile: String(data.mobile) }] })
  if (exists) throw new AppError('An account with this email or mobile already exists', 409)
  const user = await User.create({
    ...data,
    email: String(data.email).toLowerCase(),
    mobile: String(data.mobile),
    passwordHash: await bcrypt.hash(String(password), 10),
    role: 'staff',
  })
  res.status(201).json(serializeUser(user))
}))

router.patch('/:id', adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, ...staffFilter })
  if (!user) throw new AppError('Staff member not found', 404)
  const data = payload(req.body)
  if (data.email) data.email = String(data.email).toLowerCase()
  Object.assign(user, data)
  if (req.body.password) {
    if (String(req.body.password).length < 8) throw new AppError('Password must be at least 8 characters', 400)
    user.passwordHash = await bcrypt.hash(String(req.body.password), 10)
  }
  await user.save()
  res.json(serializeUser(user))
}))

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  if (String(req.user._id) === String(req.params.id)) throw new AppError('You cannot delete your own account', 400)
  const user = await User.findOneAndDelete({ _id: req.params.id, ...staffFilter })
  if (!user) throw new AppError('Staff member not found', 404)
  res.json({ message: 'Staff member deleted' })
}))

export default router
