import mongoose from 'mongoose'

const saleItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    gstRate: { type: Number, default: 0, min: 0 },
    allocations: { type: mongoose.Schema.Types.Mixed, default: [] },
  },
  { _id: false },
)

const saleSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true, index: true },
    saleDate: { type: Date, default: Date.now, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, default: 'Walk-in Customer' },
    items: { type: [saleItemSchema], required: true },
    subtotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
    paymentMethod: { type: String, enum: ['cod', 'upi', 'cash', 'online', 'netbanking'], default: 'cash' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'paid' },
    status: { type: String, enum: ['completed', 'cancelled', 'refunded'], default: 'completed' },
  },
  { timestamps: true },
)

export const Sale = mongoose.model('Sale', saleSchema)
