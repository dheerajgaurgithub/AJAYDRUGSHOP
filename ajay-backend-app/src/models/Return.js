import mongoose from 'mongoose'

const returnSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', index: true },
    customerName: { type: String, default: '' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, default: '' },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    quantity: { type: Number, required: true, min: 1 },
    reason: { type: String, default: '' },
    requestDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['under_review', 'approved', 'rejected', 'completed'], default: 'under_review', index: true },
    refundStatus: { type: String, enum: ['pending', 'processed', 'not_required'], default: 'pending' },
    resolutionNotes: { type: String, default: '' },
    restocked: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Return = mongoose.model('Return', returnSchema)
