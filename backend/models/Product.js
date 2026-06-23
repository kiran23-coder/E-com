import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  size: { type: String },
  color: { type: String },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String }
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: String },
    brand: { type: String, required: true },
    images: [{ type: String, required: true }],
    variants: [variantSchema],
    stock: { type: Number, default: 0 }, // Overall aggregated stock
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Pre-save hook to aggregate variant stocks if variants exist
productSchema.pre('save', function (next) {
  if (this.variants && this.variants.length > 0) {
    this.stock = this.variants.reduce((acc, variant) => acc + variant.stock, 0);
  }
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
