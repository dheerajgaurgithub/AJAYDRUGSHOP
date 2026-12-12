import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: '', trim: true },
    manufacturer: { type: String, default: '', trim: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
    type: { type: String, default: 'Medicine' },
    packSize: { type: String, default: '' },
    sku: { type: String, default: '', trim: true },
    barcode: { type: String, default: '', trim: true },
    composition: { type: String, default: '' },
    description: { type: String, default: '' },
    purchasePrice: { type: Number, default: 0, min: 0 },
    mrp: { type: Number, default: 0, min: 0 },
    sellingPrice: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    prescriptionRequired: { type: Boolean, default: false },
    schedule: { type: String, default: 'OTC' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    visible: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    homepageDisplay: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    tags: { type: [String], default: [] },
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
  },
  { timestamps: true },
)

productSchema.index({ name: 'text', brand: 'text', composition: 'text' })

export const Product = mongoose.model('Product', productSchema)
