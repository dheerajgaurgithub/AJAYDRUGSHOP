import { Router } from 'express'
import { uploadSingle } from '../middleware/upload.js'
import { staffOnly } from '../middleware/auth.js'
import { asyncHandler, AppError } from '../utils/helpers.js'

const router = Router()

router.post('/image', staffOnly, uploadSingle('file'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Image file is required', 400)
  res.status(201).json({ url: `/uploads/${req.file.filename}`, path: req.file.path })
}))

export default router
