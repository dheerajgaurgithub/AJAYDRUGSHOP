import mongoose from 'mongoose'

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    image: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    order: { type: Number, default: 0 },
  },
  { _id: true },
)

const websiteSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'website', unique: true },
    announcement: { type: String, default: '' },
    hero: { type: mongoose.Schema.Types.Mixed, default: {} },
    banners: { type: [bannerSchema], default: [] },
    featuredProductIds: { type: [mongoose.Schema.Types.ObjectId], ref: 'Product', default: [] },
    popularCategoryIds: { type: [mongoose.Schema.Types.ObjectId], ref: 'Category', default: [] },
    showAnnouncement: { type: Boolean, default: true },
    showHero: { type: Boolean, default: true },
  },
  { timestamps: true },
)

export const Website = mongoose.model('Website', websiteSchema)
