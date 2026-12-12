import { Router } from 'express'
import { Settings } from '../models/Settings.js'
import { asyncHandler, serializeSettings } from '../utils/helpers.js'
import { optionalAuth, staffOnly } from '../middleware/auth.js'

const router = Router()

const getDoc = async () => Settings.findOne({ key: 'settings' }).lean()

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const doc = await getDoc()
  res.json(doc ? serializeSettings(doc) : null)
}))

const upsert = asyncHandler(async (req, res) => {
  const body = req.body || {}
  const update = {}
  for (const section of ['shop', 'business', 'operations', 'platform']) {
    if (body[section] !== undefined) update[section] = body[section]
  }
  const doc = await Settings.findOneAndUpdate({ key: 'settings' }, { $set: update }, { new: true, upsert: true, setDefaultsOnInsert: true })
  res.json(serializeSettings(doc))
})

router.put('/', staffOnly, upsert)
router.patch('/', staffOnly, upsert)

export default router
