import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountAmount: { type: Number, required: true },
    minPurchaseAmount: { type: Number, default: 0 },
    expirationDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    usageLimit: { type: Number },
    usageCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

couponSchema.methods.isValid = function (purchaseAmount) {
  const isExpired = new Date() > this.expirationDate;
  const isBelowMin = purchaseAmount < this.minPurchaseAmount;
  const isOverLimit = this.usageLimit && this.usageCount >= this.usageLimit;

  return this.isActive && !isExpired && !isBelowMin && !isOverLimit;
};

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
