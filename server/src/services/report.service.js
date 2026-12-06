import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { today, dayRange } from "../utils/shopTime.js";
import { ROLES } from "../config/roles.js";
import { stockValue } from "./stock.service.js";

const isAdmin = (user) => user.roles.includes(ROLES.ADMIN);

export async function summary(user, { from, to, cashier }) {
  const admin = isAdmin(user);

  // No dates = today. Only "to" = that single day. Only "from" = that single day.
  const first = from ?? to ?? today();
  const last = to ?? first;
  const { start } = dayRange(first);
  const { end } = dayRange(last);

  const match = { createdAt: { $gte: start, $lt: end }, status: "completed" };
  if (admin) {
    if (cashier) match.cashier = new mongoose.Types.ObjectId(cashier);
  } else {
    match.cashier = user._id;                 // salesmen only ever see their own
  }

  const group = (id) => ({
    $group: {
      _id: id,
      sales: { $sum: 1 },
      units: { $sum: { $sum: "$items.quantity" } },
      gross: { $sum: "$total" },
      discounts: { $sum: "$discount" },
      costTotal: { $sum: "$costTotal" },
    },
  });

  const [result] = await Sale.aggregate([
    { $match: match },
    {
      $facet: {
        totals: [group(null)],
        byDay: [
          group({ $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: env.SHOP_TIMEZONE } }),
          { $sort: { _id: 1 } },
        ],
        byCashier: [group("$cashier"), { $sort: { gross: -1 } }],
      },
    },
  ]);

  const t = result.totals[0] ?? { sales: 0, units: 0, gross: 0, discounts: 0, costTotal: 0 };
  const profitOf = (r) => r.gross - r.costTotal;

  const totals = {
    sales: t.sales,
    units: t.units,
    gross: t.gross,
    discounts: t.discounts,
    averageSale: t.sales ? Math.round(t.gross / t.sales) : 0,
  };
  const byDay = result.byDay.map((r) => ({
    date: r._id, sales: r.sales, units: r.units, gross: r.gross,
    ...(admin && { profit: profitOf(r) }),
  }));

  const data = { range: { from: first, to: last }, totals, byDay };
  if (!admin) return data;

  // Admin-only extras
  const profit = profitOf(t);
  data.totals.cost = t.costTotal;
  data.totals.profit = profit;
  data.totals.margin = t.gross ? Math.round((profit / t.gross) * 1000) / 10 : null;   // percent

  const users = await User.find({ _id: { $in: result.byCashier.map((r) => r._id) } }, "name");
  const names = new Map(users.map((u) => [String(u._id), u.name]));
  data.byCashier = result.byCashier.map((r) => ({
    cashierId: r._id,
    name: names.get(String(r._id)) ?? "Unknown",
    sales: r.sales, units: r.units, gross: r.gross, profit: profitOf(r),
  }));

  data.stock = await stockValue();            // current stock: units, value at cost, value at retail
  return data;
}