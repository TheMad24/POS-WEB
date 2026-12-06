import Variant from "../models/Variant.js";
import StockMovement from "../models/StockMovement.js";
import { AppError } from "../utils/AppError.js";

export async function recordMovement(
  { variantId, type, quantity, userId, reason = "", reference },
  session
) {
  const filter = { _id: variantId };
  if (quantity < 0) filter.stock = { $gte: -quantity };   // can't go below zero

  // One atomic operation: check and change in a single step
  const variant = await Variant.findOneAndUpdate(
    filter,
    { $inc: { stock: quantity } },
    { returnDocument: "after", session }
  );
  if (!variant) throw new AppError(409, "INSUFFICIENT_STOCK", "Not enough stock");

  try {
    await StockMovement.create(
      [{ variant: variantId, type, quantity, reason, reference, user: userId }],
      { session }
    );
  } catch (err) {
    // No transaction to undo the stock change, so undo it by hand
    if (!session) await Variant.updateOne({ _id: variantId }, { $inc: { stock: -quantity } });
    throw err;
  }
  return variant;
}