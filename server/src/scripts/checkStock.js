import { connectDB, disconnectDB } from "../config/db.js";
import Variant from "../models/Variant.js";
import StockMovement from "../models/StockMovement.js";
import Sale from "../models/Sale.js";

await connectDB();

let problems = 0;

// 1. Every variant's stock must equal the sum of its movements
const sums = await StockMovement.aggregate([
  { $group: { _id: "$variant", total: { $sum: "$quantity" } } },
]);
const byVariant = new Map(sums.map((s) => [String(s._id), s.total]));

const variants = await Variant.find({}, "barcode stock");
for (const v of variants) {
  const expected = byVariant.get(String(v._id)) ?? 0;
  if (expected !== v.stock) {
    problems++;
    console.log(`MISMATCH ${v.barcode}: stock=${v.stock}, movements add up to ${expected}`);
  }
}

// 2. Sale movements must belong to an existing sale.
//    A rolled-back checkout nets to zero, so it is not flagged.
const saleIds = new Set((await Sale.find({}, "_id")).map((s) => String(s._id)));

const refs = await StockMovement.aggregate([
  { $match: { reference: { $ne: null } } },
  { $group: { _id: "$reference", net: { $sum: "$quantity" }, types: { $addToSet: "$type" } } },
]);

for (const r of refs) {
  if (r.types.includes("sale") && !saleIds.has(String(r._id)) && r.net !== 0) {
    problems++;
    console.log(`ORPHAN sale movements for missing sale ${r._id} (net ${r.net})`);
  }
}

console.log(
  problems
    ? `${problems} problem(s) found.`
    : "All stock numbers match their movements, and no orphan sale movements."
);

await disconnectDB();