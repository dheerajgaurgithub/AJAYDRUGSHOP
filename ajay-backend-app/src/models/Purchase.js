import mongoose from 'mongoose'

const purchaseSchema = new mongoose.Schema(
  {
    purchaseRef: { type: String, required: true, unique: true, trim: true },
    invoiceNumber: { type: String, default: '', trim: true },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    productName: { type: String, default: '' },
    batchNumber: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    purchaseRate: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 0, min: 0 },
    purchaseDate: { type: Date, default: Date.now },
    totalAmount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['received', 'pending', 'cancelled'], default: 'received' },
  },
  { timestamps: true },
)

export const Purchase = mongoose.model('Purchase', purchaseSchema)
