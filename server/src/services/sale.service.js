import mongoose from "mongoose";
import Sale from "../models/Sale.js";
import Variant from "../models/Variant.js";
import Counter from "../models/Counter.js";
import { AppError } from "../utils/AppError.js";
import { inTransaction } from "../utils/transaction.js";
import { today, dayRange } from "../utils/shopTime.js";
import { logger } from "../utils/logger.js";
import { ROLES } from "../config/roles.js";
import { recordMovement } from "./stock.service.js";

const isAdmin = (user) => user.roles.includes(ROLES.ADMIN);

async function nextSaleNumber() {
  const day = today().replaceAll("-", "");
  const counter = await Counter.findOneAndUpdate(
    { _id: `sale:${day}` },
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  return `${day}-${String(counter.seq).padStart(4, "0")}`;
}

// Puts stock back with reversing movements (the ledger is never edited)
async function undoMovements(done, saleId, user) {
  for (const { variantId, quantity } of done) {
    try {
      await recordMovement({
        variantId, type: "adjustment", quantity, userId: user.id,
        reason: "Checkout rolled back", reference: saleId,
      });
    } catch (err) {
      logger.error({ err, variantId, saleId }, "Could not undo a stock movement");
    }
  }
}

export async function checkout(user, data) {
  const discount = data.discount ?? 0;
  if (discount > 0 && !isAdmin(user)) {
    throw new AppError(403, "DISCOUNT_NOT_ALLOWED", "Only an admin can give a discount");
  }

  // Merge lines for the same variant
  const wanted = new Map();
  for (const { variantId, quantity } of data.items) {
    const key = variantId.toLowerCase();
    wanted.set(key, (wanted.get(key) ?? 0) + quantity);
  }

  const variants = await Variant.find({ _id: { $in: [...wanted.keys()] } })
    .populate("product", "name brand active");
  const byId = new Map(variants.map((v) => [String(v._id), v]));

  // Validate everything BEFORE touching stock
  const problems = [];
  const items = [];
  for (const [id, quantity] of wanted) {
    const v = byId.get(id);
    if (!v || !v.active || !v.product?.active) {
      problems.push({ variantId: id, reason: "UNAVAILABLE" });
    } else if (v.stock < quantity) {
      problems.push({
        variantId: id, barcode: v.barcode, reason: "INSUFFICIENT_STOCK",
        available: v.stock, requested: quantity,
      });
    } else {
      items.push({
        variant: v._id, product: v.product._id,
        name: v.product.name, brand: v.product.brand,
        size: v.size, color: v.color, barcode: v.barcode,
        quantity,
        listPrice: v.sellPrice,
        unitPrice: v.effectivePrice(),
        unitCost: v.costPrice,
      });
    }
  }
  if (problems.length) {
    throw new AppError(409, "CHECKOUT_BLOCKED", "Some items cannot be sold", { problems });
  }

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  if (discount > subtotal) {
    throw new AppError(400, "INVALID_DISCOUNT", "The discount is larger than the total");
  }
  const total = subtotal - discount;
  const received = data.payment.received;
  if (received < total) {
    throw new AppError(400, "INSUFFICIENT_PAYMENT", "Amount received is less than the total", { total, received });
  }
  const costTotal = items.reduce((s, i) => s + i.unitCost * i.quantity, 0);

  const number = await nextSaleNumber();
  const saleId = new mongoose.Types.ObjectId();

  await inTransaction(async (session) => {
    const done = [];
    try {
      for (const item of items) {
        await recordMovement(
          {
            variantId: item.variant, type: "sale", quantity: -item.quantity,
            userId: user.id, reason: `Sale ${number}`, reference: saleId,
          },
          session
        );
        done.push({ variantId: item.variant, quantity: item.quantity });
      }

      await Sale.create(
        [{
          _id: saleId, number, cashier: user._id, items,
          subtotal, discount, total, costTotal,
          payment: { method: data.payment.method, received, change: received - total },
        }],
        { session }
      );
    } catch (err) {
      if (!session) await undoMovements(done, saleId, user);   // no transaction = undo by hand
      throw err;
    }
  });

  return Sale.findById(saleId).populate("cashier", "name username");
}

export async function getById(user, id) {
  const sale = await Sale.findById(id).populate("cashier", "name username");
  const mine = sale && String(sale.cashier?._id) === String(user._id);
  if (!sale || (!isAdmin(user) && !mine)) {
    throw new AppError(404, "NOT_FOUND", "Sale not found");
  }
  return sale;
}

export async function list(user, { date, cashier, page, limit }) {
  const { start, end } = dayRange(date ?? today());
  const filter = { createdAt: { $gte: start, $lt: end } };
  if (isAdmin(user)) {
    if (cashier) filter.cashier = new mongoose.Types.ObjectId(cashier);
  } else {
    filter.cashier = user._id;
  }

  const [sales, count, agg] = await Promise.all([
    Sale.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .populate("cashier", "name"),
    Sale.countDocuments(filter),
    Sale.aggregate([
      { $match: { ...filter, status: "completed" } },
      { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$total" }, costTotal: { $sum: "$costTotal" } } },
    ]),
  ]);

  return {
    date: date ?? today(),
    items: sales.map((s) => ({
      id: s._id, number: s.number, createdAt: s.createdAt, status: s.status,
      cashier: s.cashier?.name ?? null, total: s.total,
      itemCount: s.items.reduce((n, i) => n + i.quantity, 0),
    })),
    count, page, pages: Math.ceil(count / limit),
    summary: agg[0] ?? { count: 0, total: 0, costTotal: 0 },
  };
}