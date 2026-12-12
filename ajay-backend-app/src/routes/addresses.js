import { Router } from 'express'
import { Address } from '../models/Address.js'
import { asyncHandler, AppError, serializeAddress, isValidObjectId } from '../utils/helpers.js'
import { customerOnly } from '../middleware/auth.js'

const router = Router()

const payload = (body = {}) => {
  const out = {}
  for (const f of ['label', 'name', 'mobile', 'house', 'street', 'area', 'landmark', 'city', 'state', 'pin']) if (body[f] !== undefined) out[f] = body[f]
  if (body.isDefault !== undefined) out.isDefault = Boolean(body.isDefault)
  return out
}

router.get('/', customerOnly, asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id }).sort({ isDefault: -1, createdAt: -1 }).lean()
  res.json(addresses.map(serializeAddress))
}))

router.post('/', customerOnly, asyncHandler(async (req, res) => {
  const data = payload(req.body)
  if (!data.house && !data.street && !data.area) throw new AppError('Address details are required', 400)
  if (data.isDefault) await Address.updateMany({ userId: req.user._id }, { isDefault: false })
  const address = await Address.create({ ...data, userId: req.user._id, name: data.name || req.user.name, mobile: data.mobile || req.user.mobile })
  res.status(201).json(serializeAddress(address))
}))

const updateAddress = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid address id', 400)
  const address = await Address.findOne({ _id: req.params.id, userId: req.user._id })
  if (!address) throw new AppError('Address not found', 404)
  const data = payload(req.body)
  if (data.isDefault) await Address.updateMany({ userId: req.user._id, _id: { $ne: address._id } }, { isDefault: false })
  Object.assign(address, data)
  await address.save()
  res.json(serializeAddress(address))
})

router.put('/:id', customerOnly, updateAddress)
router.patch('/:id', customerOnly, updateAddress)

router.delete('/:id', customerOnly, asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new AppError('Invalid address id', 400)
  const address = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
  if (!address) throw new AppError('Address not found', 404)
  res.json({ message: 'Address deleted' })
}))

export default router
