import mongoose from 'mongoose'

const prescriptionSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    customerName: { type: String, default: '' },
    documentName: { type: String, default: '' },
    documentType: { type: String, default: '' },
    filePath: { type: String, default: '' },
    previewLabel: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending_review', 'under_review', 'verified', 'rejected', 'more_info_required'],
      default: 'pending_review',
      index: true,
    },
    reviewerNotes: { type: String, default: '' },
    reviewedAt: { type: Date },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

prescriptionSchema.index({ orderId: 1, status: 1 })

export const Prescription = mongoose.model('Prescription', prescriptionSchema)
