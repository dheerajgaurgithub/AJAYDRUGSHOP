import { Router } from 'express'
import { asyncHandler, AppError } from '../utils/helpers.js'

const router = Router()

router.post('/initiate', asyncHandler(async (req, res) => {
  throw new AppError('Payment gateway is not configured', 501)
}))

router.post('/verify', asyncHandler(async (req, res) => {
  throw new AppError('Payment gateway is not configured', 501)
}))

export default router
