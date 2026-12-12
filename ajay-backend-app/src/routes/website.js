import { Router } from 'express'
import { Website } from '../models/Website.js'
import { asyncHandler, serializeWebsite } from '../utils/helpers.js'
import { optionalAuth, staffOnly } from '../middleware/auth.js'

const router = Router()

const getDoc = async () => Website.findOne({ key: 'website' }).lean()

router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const doc = await getDoc()
  res.json(doc ? serializeWebsite(doc) : null)
}))

const upsert = asyncHandler(async (req, res) => {
  const body = req.body || {}
  const update = {}
  for (const f of ['announcement', 'hero', 'banners', 'showAnnouncement', 'showHero']) if (body[f] !== undefined) update[f] = body[f]
  if (body.featuredProductIds !== undefined) update.featuredProductIds = body.featuredProductIds
  if (body.popularCategoryIds !== undefined) update.popularCategoryIds = body.popularCategoryIds
  const doc = await Website.findOneAndUpdate({ key: 'website' }, { $set: update }, { new: true, upsert: true, setDefaultsOnInsert: true })
  res.json(serializeWebsite(doc))
})

router.put('/', staffOnly, upsert)
router.patch('/', staffOnly, upsert)

export default router
