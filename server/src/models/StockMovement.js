import mongoose from "mongoose";

export const MOVEMENT_TYPES = ["initial", "sale", "adjustment", "purchase", "return", "count"];

const movementSchema = new mongoose.Schema(
  {
    variant: { type: mongoose.Schema.Types.ObjectId, ref: "Variant", required: true },
    type: { type: String, enum: MOVEMENT_TYPES, required: true },
    quantity: {
      type: Number,
      required: true,
      validate: { validator: (n) => Number.isInteger(n) && n !== 0, message: "quantity must be a non-zero integer" },
    },
    reason: { type: String, trim: true, default: "" },
    reference: { type: mongoose.Schema.Types.ObjectId },   // e.g. the sale id later
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

movementSchema.index({ variant: 1, createdAt: -1 });

export default mongoose.model("StockMovement", movementSchema);