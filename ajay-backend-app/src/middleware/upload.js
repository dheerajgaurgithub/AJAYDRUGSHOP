import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { AppError } from '../utils/helpers.js'

const uploadDir = process.env.UPLOAD_DIR || 'uploads'
fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '')
    const safe = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`
    cb(null, safe)
  },
})

const allowed = /jpeg|jpg|png|webp|pdf/i
export const upload = multer({
  storage,
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 10) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const ok = allowed.test(ext) || allowed.test(file.mimetype || '')
    if (ok) return cb(null, true)
    cb(new AppError('Only image or PDF files are allowed', 400))
  },
})

export const uploadSingle = (field = 'file') => upload.single(field)
export const uploadAny = upload.any()
