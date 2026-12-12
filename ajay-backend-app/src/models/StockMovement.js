import mongoose from 'mongoose'

const stockMovementSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now, index: true },
    type: { type: String, enum: ['in', 'out', 'adjustment'], required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', index: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    quantity: { type: Number, required: true },
    reason: { type: String, default: '' },
    reference: { type: String, default: '' },
  },
  { timestamps: true },
)

export const StockMovement = mongoose.model('StockMovement', stockMovementSchema)
