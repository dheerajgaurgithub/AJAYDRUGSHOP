import mongoose from 'mongoose'

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'settings', unique: true },
    shop: { type: mongoose.Schema.Types.Mixed, default: {} },
    business: { type: mongoose.Schema.Types.Mixed, default: {} },
    operations: { type: mongoose.Schema.Types.Mixed, default: {} },
    platform: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
)

export const Settings = mongoose.model('Settings', settingsSchema)
