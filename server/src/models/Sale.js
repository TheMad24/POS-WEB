import mongoose from "mongoose";

const money = { type: Number, required: true, min: 0, validate: Number.isInteger };

const itemSchema = new mongoose.Schema(
  {
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "Variant", required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    size: { type: String, required: true },
    color: { type: String, required: true },
    barcode: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
    listPrice: money,    // normal sell price at that moment
    unitPrice: money,    // price actually charged (promo applied)
    unitCost: money,     // your purchase price at that moment
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    cashier: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    subtotal: money,
    discount: { ...money, default: 0 },
    total: money,
    costTotal: money,
    payment: {
      method: { type: String, enum: ["cash"], default: "cash" },
      received: money,
      change: money,
    },
    status: { type: String, enum: ["completed", "voided"], default: "completed" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

saleSchema.pre("save", function () {
  if (!this.isNew) throw new Error("Sales are immutable");
});

saleSchema.index({ createdAt: -1 });
saleSchema.index({ cashier: 1, createdAt: -1 });

export default mongoose.model("Sale", saleSchema);