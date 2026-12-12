import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    registeredAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pin: { type: String, default: '' },
    totalOrders: { type: Number, default: 0 },
    totalPurchaseValue: { type: Number, default: 0 },
  },
  { timestamps: true },
)

export const Customer = mongoose.model('Customer', customerSchema)
