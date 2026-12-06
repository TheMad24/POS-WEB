import mongoose from "mongoose";
import Variant from "../models/Variant.js";
import StockMovement from "../models/StockMovement.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { AppError } from "../utils/AppError.js";

// ---------------------------------------------------------------
// The ONLY place where Variant.stock is changed.
// Every change writes a StockMovement (the ledger is never edited).
// ---------------------------------------------------------------
export async function recordMovement(
  { variantId, type, quantity, userId, reason = "", reference },
  session
) {
  const filter = { _id: variantId };
  if (quantity < 0) filter.stock = { $gte: -quantity };   // can't go below zero

  // One atomic operation: the check and the change happen together
  const variant = await Variant.findOneAndUpdate(
    filter,
    { $inc: { stock: quantity } },
    { returnDocument: "after", session }
  );
  if (!variant) {
    throw new AppError(409, "INSUFFICIENT_STOCK", "Not enough stock", { variantId });
  }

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

// ---------------------------------------------------------------
// Stock view
// ---------------------------------------------------------------
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listStock({ q, category, filter, page, limit }) {
  const match = {};
  if (category) match["product.category"] = new mongoose.Types.ObjectId(category);
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    match.$or = [{ "product.name": rx }, { "product.brand": rx }, { barcode: rx }, { color: rx }];
  }
  if (filter === "low") match.$expr = { $lte: ["$stock", "$lowStockAt"] };
  if (filter === "out") match.stock = 0;

  const [result] = await Variant.aggregate([
    { $match: { active: true } },
    { $lookup: { from: Product.collection.name, localField: "product", foreignField: "_id", as: "product" } },
    { $unwind: "$product" },
    { $match: { "product.active": true } },
    { $lookup: { from: Category.collection.name, localField: "product.category", foreignField: "_id", as: "category" } },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    { $match: match },
    {
      $facet: {
        rows: [
          { $sort: { "product.name": 1, color: 1, size: 1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
        ],
        total: [{ $count: "n" }],
        summary: [
          {
            $group: {
              _id: null,
              units: { $sum: "$stock" },
              costValue: { $sum: { $multiply: ["$stock", "$costPrice"] } },
              retailValue: { $sum: { $multiply: ["$stock", "$sellPrice"] } },
            },
          },
        ],
      },
    },
  ]).collation({ locale: "en", strength: 2 });

  const total = result.total[0]?.n ?? 0;
  const s = result.summary[0] ?? { units: 0, costValue: 0, retailValue: 0 };
  return {
    rows: result.rows,
    total,
    page,
    pages: Math.ceil(total / limit),
    summary: { units: s.units, costValue: s.costValue, retailValue: s.retailValue },
  };
}

// ---------------------------------------------------------------
// Barcode lookup (used by the counter on every scan)
// ---------------------------------------------------------------
export async function findByBarcode(code) {
  const variant = await Variant.findOne({ barcode: code, active: true }).populate({
    path: "product",
    select: "name brand category images active",
  });
  if (!variant || !variant.product?.active) {
    throw new AppError(404, "NOT_FOUND", "No product with this barcode");
  }
  return variant;
}

// ---------------------------------------------------------------
// Movement history of one variant (admin only, enforced in the route)
// ---------------------------------------------------------------
export async function movementsFor(variantId, limit = 50) {
  if (!(await Variant.exists({ _id: variantId }))) {
    throw new AppError(404, "NOT_FOUND", "Variant not found");
  }
  return StockMovement.find({ variant: variantId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user", "name username");
}

export async function stockValue() {
  const [row] = await Variant.aggregate([
    { $match: { active: true } },
    {
      $group: {
        _id: null,
        units: { $sum: "$stock" },
        costValue: { $sum: { $multiply: ["$stock", "$costPrice"] } },
        retailValue: { $sum: { $multiply: ["$stock", "$sellPrice"] } },
      },
    },
  ]);
  return row
    ? { units: row.units, costValue: row.costValue, retailValue: row.retailValue }
    : { units: 0, costValue: 0, retailValue: 0 };
}