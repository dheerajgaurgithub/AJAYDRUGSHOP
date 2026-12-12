import { Router } from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { User } from '../models/User.js'
import { Customer } from '../models/Customer.js'
import { asyncHandler, AppError, serializeUser, serializeCustomer } from '../utils/helpers.js'
import { authenticate, authorize, signToken } from '../middleware/auth.js'

const router = Router()

const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const validMobile = (mobile) => /^[6-9]\d{9}$/.test(String(mobile || ''))

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  jobRole: user.jobRole || '',
  designation: user.designation || '',
  avatar: user.avatar || '',
})

const issueSession = (res, user, extra = {}) => {
  const token = signToken(user)
  res.json({ token, user: publicUser(user), ...extra })
}

const findCustomerForUser = async (userId) => Customer.findOne({ userId })

router.post('/signup', asyncHandler(async (req, res) => {
  const { name, mobile, email, password } = req.body || {}
  if (!name?.trim()) throw new AppError('Full name is required', 400)
  if (!validMobile(mobile)) throw new AppError('Enter a valid 10-digit mobile number', 400)
  if (!validEmail(email)) throw new AppError('Enter a valid email address', 400)
  if (!password || String(password).length < 8) throw new AppError('Password must be at least 8 characters', 400)

  const exists = await User.findOne({ $or: [{ email: String(email).toLowerCase() }, { mobile: String(mobile) }] })
  if (exists) throw new AppError('An account with this mobile or email already exists', 409)

  const passwordHash = await bcrypt.hash(String(password), 10)
  const user = await User.create({ name: name.trim(), mobile: String(mobile), email: String(email).toLowerCase(), passwordHash, role: 'customer' })
  const customer = await Customer.create({
    userId: user._id,
    name: user.name,
    mobile: user.mobile,
    email: user.email,
    registeredAt: new Date(),
    status: 'active',
  })
  issueSession(res, user, { customer: serializeCustomer(customer) })
}))

router.post('/login', asyncHandler(async (req, res) => {
  const { identifier, mobile, email, password } = req.body || {}
  const loginId = identifier || mobile || email
  if (!loginId || !password) throw new AppError('Mobile/email and password are required', 400)
  const user = await User.findOne({
    $or: [{ email: String(loginId).toLowerCase() }, { mobile: String(loginId) }],
  }).select('+passwordHash')
  if (!user || user.status !== 'active') throw new AppError('Invalid credentials', 401)
  if (user.role !== 'customer') throw new AppError('This account does not have customer access', 403)
  const ok = await bcrypt.compare(String(password), user.passwordHash)
  if (!ok) throw new AppError('Invalid credentials', 401)
  const customer = await findCustomerForUser(user._id)
  issueSession(res, user, { customer: customer ? serializeCustomer(customer) : null })
}))

router.post('/logout', authenticate, asyncHandler(async (req, res) => {
  res.json({ message: 'Logged out' })
}))

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const customer = req.user.role === 'customer' ? await findCustomerForUser(req.user._id) : null
  res.json({ user: serializeUser(req.user), customer: customer ? serializeCustomer(customer) : null })
}))

router.put('/me', authenticate, authorize('customer'), asyncHandler(async (req, res) => {
  const { name, mobile, email } = req.body || {}
  const update = {}
  if (name !== undefined) update.name = String(name).trim()
  if (mobile !== undefined) {
    if (!validMobile(mobile)) throw new AppError('Enter a valid 10-digit mobile number', 400)
    update.mobile = String(mobile)
  }
  if (email !== undefined) {
    if (!validEmail(email)) throw new AppError('Enter a valid email address', 400)
    update.email = String(email).toLowerCase()
  }
  if (update.email || update.mobile) {
    const clash = await User.findOne({ _id: { $ne: req.user._id }, $or: [{ email: update.email }, { mobile: update.mobile }] })
    if (clash) throw new AppError('Another account already uses this email or mobile', 409)
  }
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true })
  if (user.role === 'customer') {
    await Customer.findOneAndUpdate({ userId: user._id }, { name: user.name, mobile: user.mobile, email: user.email }, { new: true })
  }
  res.json(serializeUser(user))
}))

router.post('/change-password', authenticate, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, current, next } = req.body || {}
  const oldPassword = currentPassword || current
  const newPass = newPassword || next
  if (!oldPassword || !newPass) throw new AppError('Current and new password are required', 400)
  if (String(newPass).length < 8) throw new AppError('New password must be at least 8 characters', 400)
  const user = await User.findById(req.user._id).select('+passwordHash')
  const ok = await bcrypt.compare(String(oldPassword), user.passwordHash)
  if (!ok) throw new AppError('Current password is incorrect', 400)
  user.passwordHash = await bcrypt.hash(String(newPass), 10)
  await user.save()
  res.json({ message: 'Password changed successfully' })
}))

router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email, mobile } = req.body || {}
  const user = await User.findOne({ $or: [{ email: String(email || '').toLowerCase() }, { mobile: String(mobile || '') }] })
  if (user) {
    const token = crypto.randomBytes(32).toString('hex')
    user.passwordResetToken = token
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000)
    await user.save()
    if (process.env.NODE_ENV !== 'production') {
      return res.json({ message: 'Password reset token generated (development only)', resetToken: token })
    }
  }
  res.json({ message: 'If an account exists for that email or mobile, a reset link will be sent.' })
}))

router.post('/reset-password', asyncHandler(async (req, res) => {
  const { token, password } = req.body || {}
  if (!token || !password) throw new AppError('Token and password are required', 400)
  if (String(password).length < 8) throw new AppError('Password must be at least 8 characters', 400)
  const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: new Date() } }).select('+passwordResetToken +passwordResetExpires +passwordHash')
  if (!user) throw new AppError('Invalid or expired reset token', 400)
  user.passwordHash = await bcrypt.hash(String(password), 10)
  user.passwordResetToken = undefined
  user.passwordResetExpires = undefined
  await user.save()
  res.json({ message: 'Password reset successfully' })
}))

// Admin/staff auth
router.post('/admin/register', asyncHandler(async (req, res) => {
  const staffCount = await User.countDocuments({ role: { $in: ['admin', 'staff'] } })
  if (staffCount > 0) throw new AppError('Admin registration is closed after initial setup', 403)
  const { name, mobile, email, password, jobRole, designation, permissions } = req.body || {}
  if (!name?.trim()) throw new AppError('Name is required', 400)
  if (!validEmail(email)) throw new AppError('Enter a valid email address', 400)
  if (!validMobile(mobile)) throw new AppError('Enter a valid 10-digit mobile number', 400)
  if (!password || String(password).length < 8) throw new AppError('Password must be at least 8 characters', 400)
  const exists = await User.findOne({ $or: [{ email: String(email).toLowerCase() }, { mobile: String(mobile) }] })
  if (exists) throw new AppError('An account with this email or mobile already exists', 409)
  const passwordHash = await bcrypt.hash(String(password), 10)
  const user = await User.create({
    name: name.trim(),
    mobile: String(mobile),
    email: String(email).toLowerCase(),
    passwordHash,
    role: 'admin',
    jobRole: jobRole || 'owner',
    designation: designation || 'Owner / Pharmacist',
    permissions: permissions || {},
  })
  issueSession(res, user)
}))

router.post('/admin/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) throw new AppError('Email and password are required', 400)
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+passwordHash')
  if (!user || user.status !== 'active' || !['admin', 'staff'].includes(user.role)) throw new AppError('Invalid credentials', 401)
  const ok = await bcrypt.compare(String(password), user.passwordHash)
  if (!ok) throw new AppError('Invalid credentials', 401)
  issueSession(res, user)
}))

router.post('/admin/logout', authenticate, asyncHandler(async (req, res) => res.json({ message: 'Logged out' })))

router.get('/admin/me', authenticate, authorize('admin', 'staff'), asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) })
}))

export default router
