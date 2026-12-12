import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { AppError, asyncHandler } from '../utils/helpers.js'

const extractToken = (req) => {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7)
  return null
}

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = extractToken(req)
  if (!token) return next(new AppError('Authentication required', 401))
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id).select('-passwordHash -passwordResetToken -passwordResetExpires')
    if (!user || user.status !== 'active') return next(new AppError('Invalid or inactive account', 401))
    req.user = user
    next()
  } catch {
    next(new AppError('Invalid or expired token', 401))
  }
})

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req)
  if (!token) return next()
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id).select('-passwordHash -passwordResetToken -passwordResetExpires')
    if (user && user.status === 'active') req.user = user
  } catch {
    // ignore invalid token for public endpoints
  }
  next()
})

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401))
  if (!roles.includes(req.user.role)) return next(new AppError('Forbidden', 403))
  next()
}

export const staffOnly = [authenticate, authorize('admin', 'staff')]
export const adminOnly = [authenticate, authorize('admin')]
export const customerOnly = [authenticate, authorize('customer')]

export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role, jobRole: user.jobRole || '' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
