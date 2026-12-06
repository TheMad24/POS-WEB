import { connectDB, disconnectDB } from "../config/db.js";
import Variant from "../models/Variant.js";
import StockMovement from "../models/StockMovement.js";

await connectDB();

const sums = await StockMovement.aggregate([
  { $group: { _id: "$variant", total: { $sum: "$quantity" } } },
]);
const byVariant = new Map(sums.map((s) => [String(s._id), s.total]));

const variants = await Variant.find({}, "barcode stock");
let problems = 0;
for (const v of variants) {
  const expected = byVariant.get(String(v._id)) ?? 0;
  if (expected !== v.stock) {
    problems++;
    console.log(`MISMATCH ${v.barcode}: stock=${v.stock}, movements add up to ${expected}`);
  }
}

console.log(problems ? `${problems} mismatch(es) found.` : "All stock numbers match their movements.");
await disconnectDB();