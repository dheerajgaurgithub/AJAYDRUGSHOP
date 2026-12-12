import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['order', 'prescription', 'stock', 'expiry', 'return', 'customer', 'product', 'sale', 'system'], default: 'system' },
    title: { type: String, required: true },
    message: { type: String, default: '' },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

notificationSchema.index({ read: 1, createdAt: -1 })

export const Notification = mongoose.model('Notification', notificationSchema)
