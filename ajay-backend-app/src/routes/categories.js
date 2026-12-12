import { Router } from 'express'
import { Category } from '../models/Category.js'
import { Product } from '../models/Product.js'
import { asyncHandler, AppError, serializeCategory, isValidObjectId } from '../utils/helpers.js'
import { optionalAuth, staffOnly } from '../middleware/auth.js'

const router = Router()

const slugify = (name = '') =>
  String(name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const isStaff = req.user && ['admin', 'staff'].includes(req.user.role)
  const filter = {}
  if (!isStaff) filter.status = 'active'
  if (req.query.status) filter.status = req.query.status
  const categories = await Category.find(filter).sort({ order: 1, name: 1 }).lean()
  res.json(categories.map(serializeCategory))
}))

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const category = isValidObjectId(req.params.id)
    ? await Category.findById(req.params.id).lean()
    : await Category.findOne({ slug: req.params.id }).lean()
  if (!category) throw new AppError('Category not found', 404)
  const isStaff = req.user && ['admin', 'staff'].includes(req.user.role)
  if (!isStaff && category.status !== 'active') throw new AppError('Category not found', 404)
  res.json(serializeCategory(category))
}))

const payload = (body = {}) => {
  const out = {}
  if (body.name !== undefined) out.name = String(body.name).trim()
  if (body.slug !== undefined) out.slug = slugify(body.slug)
  if (body.description !== undefined) out.description = body.description || ''
  if (body.image !== undefined) out.image = body.image || ''
  if (body.status !== undefined) out.status = body.status
  if (body.order !== undefined) out.order = Number(body.order) || 0
  return out
}

router.post('/', staffOnly, asyncHandler(async (req, res) => {
  const data = payload(req.body)
  if (!data.name) throw new AppError('Category name is required', 400)
  if (!data.slug) data.slug = slugify(data.name)
  const maxOrder = await Category.findOne().sort({ order: -1 }).select('order').lean()
  if (data.order === undefined) data.order = (maxOrder?.order || 0) + 1
  const category = await Category.create(data)
  res.status(201).json(serializeCategory(category))
}))

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
  if (!category) throw new AppError('Category not found', 404)
  const data = payload(req.body)
  if (data.name && !data.slug && !req.body.slug) data.slug = slugify(data.name)
  Object.assign(category, data)
  await category.save()
  res.json(serializeCategory(category))
})

router.patch('/:id', staffOnly, updateCategory)
router.put('/:id', staffOnly, updateCategory)

router.delete('/:id', staffOnly, asyncHandler(async (req, res) => {
  const count = await Product.countDocuments({ categoryId: req.params.id })
  if (count > 0) throw new AppError('Categories with products cannot be deleted. Reassign products first.', 400)
  const category = await Category.findByIdAndDelete(req.params.id)
  if (!category) throw new AppError('Category not found', 404)
  res.json({ message: 'Category deleted' })
}))

export default router
