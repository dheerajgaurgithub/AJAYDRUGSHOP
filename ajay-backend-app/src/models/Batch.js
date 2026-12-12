import mongoose from 'mongoose'

const batchSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    batchNumber: { type: String, required: true, trim: true },
    manufacturer: { type: String, default: '' },
    mfgDate: { type: Date },
    expiryDate: { type: Date, index: true },
    purchasePrice: { type: Number, default: 0, min: 0 },
    mrp: { type: Number, default: 0, min: 0 },
    quantity: { type: Number, default: 0, min: 0 },
    receivedQuantity: { type: Number, default: 0, min: 0 },
    minStock: { type: Number, default: 0, min: 0 },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    purchaseRef: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive', 'expired', 'damaged'], default: 'active' },
  },
  { timestamps: true },
)

batchSchema.index({ productId: 1, batchNumber: 1 })

export const Batch = mongoose.model('Batch', batchSchema)
