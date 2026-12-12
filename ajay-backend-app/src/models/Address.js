import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, default: 'Home' },
    name: { type: String, default: '' },
    mobile: { type: String, default: '' },
    house: { type: String, default: '' },
    street: { type: String, default: '' },
    area: { type: String, default: '' },
    landmark: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pin: { type: String, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Address = mongoose.model('Address', addressSchema)
