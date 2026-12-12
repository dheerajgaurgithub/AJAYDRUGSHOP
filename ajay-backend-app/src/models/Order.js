import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 0, min: 0 },
    packSize: { type: String, default: '' },
    prescription: { type: Boolean, default: false },
    allocations: { type: mongoose.Schema.Types.Mixed, default: [] },
  },
  { _id: false },
)

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    customerName: { type: String, required: true },
    mobile: { type: String, default: '' },
    email: { type: String, default: '', lowercase: true },
    deliveryAddress: { type: mongoose.Schema.Types.Mixed, default: '' },
    items: { type: [orderItemSchema], required: true },
    prescriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
    status: {
      type: String,
      enum: ['pending', 'prescription_required', 'confirmed', 'processing', 'ready_for_dispatch', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentMethod: { type: String, enum: ['cod', 'upi', 'cash', 'online', 'netbanking'], default: 'cod' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending' },
    subtotal: { type: Number, default: 0, min: 0 },
    mrpTotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    deliveryCharge: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
    stockDeducted: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    timeline: { type: [timelineEntrySchema], default: [] },
  },
  { timestamps: true },
)

export const Order = mongoose.model('Order', orderSchema)
