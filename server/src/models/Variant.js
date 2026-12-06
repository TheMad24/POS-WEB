import mongoose from "mongoose";

const isMoney = {
  validator: (v) => v == null || Number.isInteger(v),
  message: "{PATH} must be a whole number",
};

const variantSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    barcode: { type: String, required: true, trim: true },
    costPrice: { type: Number, required: true, min: 0, validate: isMoney },
    sellPrice: { type: Number, required: true, min: 0, validate: isMoney },
    promoPrice: { type: Number, min: 0, validate: isMoney, default: null },
    promoEndsAt: { type: Date, default: null },
    stock: { type: Number, default: 0, min: 0, validate: isMoney },
    lowStockAt: { type: Number, default: 2, min: 0, validate: isMoney },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

variantSchema.pre("validate", function () {
  if (this.promoPrice != null && this.promoPrice >= this.sellPrice) {
    this.invalidate("promoPrice", "promoPrice must be lower than sellPrice");
  }
});

// The price the customer actually pays right now
variantSchema.methods.effectivePrice = function (now = new Date()) {
  const promoOn =
    this.promoPrice != null && (!this.promoEndsAt || this.promoEndsAt > now);
  return promoOn ? this.promoPrice : this.sellPrice;
};

variantSchema.index({ barcode: 1 }, { unique: true });
variantSchema.index(
  { product: 1, size: 1, color: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

export default mongoose.model("Variant", variantSchema);