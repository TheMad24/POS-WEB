import Product from "../models/Product.js";
import Variant from "../models/Variant.js";
import Category from "../models/Category.js";
import { AppError } from "../utils/AppError.js";
import { inTransaction } from "../utils/transaction.js";
import { generateBarcode } from "../utils/barcode.js";
import { recordMovement } from "./stock.service.js";
import StockMovement from "../models/StockMovement.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function assertCategory(id) {
  if (!(await Category.exists({ _id: id, active: true }))) {
    throw new AppError(400, "INVALID_CATEGORY", "Category not found");
  }
}

export async function getById(id, includeInactive = false) {
  const product = await Product.findById(id).populate("category", "name");
  if (!product || (!product.active && !includeInactive)) {
    throw new AppError(404, "NOT_FOUND", "Product not found");
  }
  const variants = await Variant.find({
    product: id,
    ...(includeInactive ? {} : { active: true }),
  }).sort({ color: 1, size: 1 });
  return { product, variants };
}

export async function list({ q, category, includeInactive, page, limit }) {
  const filter = {};
  if (!includeInactive) filter.active = true;
  if (category) filter.category = category;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { brand: rx }];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  const stats = await Variant.aggregate([
    { $match: { product: { $in: products.map((p) => p._id) }, active: true } },
    { $group: { _id: "$product", variantCount: { $sum: 1 }, totalStock: { $sum: "$stock" } } },
  ]);
  const byProduct = new Map(stats.map((s) => [String(s._id), s]));

  const items = products.map((p) => {
    const s = byProduct.get(String(p._id));
    return {
      ...p.toObject(),
      variantCount: s?.variantCount ?? 0,
      totalStock: s?.totalStock ?? 0,
      hasImages: p.images.length > 0,
    };
  });

  return { items, total, page, pages: Math.ceil(total / limit) };
}

async function assertBarcodesFree(codes) {
  if (!codes.length) return;
  const taken = await Variant.find({ barcode: { $in: codes } }).distinct("barcode");
  if (taken.length) {
    throw new AppError(409, "DUPLICATE", "Barcode already in use", { barcode: taken });
  }
}

// Removes everything created for a product whose creation failed midway.
// Safe because the product is brand new, so nothing else references it.
async function rollbackProduct(productId) {
  if (!productId) return;
  const ids = await Variant.find({ product: productId }).distinct("_id");
  await StockMovement.deleteMany({ variant: { $in: ids } });
  await Variant.deleteMany({ product: productId });
  await Product.deleteOne({ _id: productId });
}

export async function create(user, data) {
  await assertCategory(data.category);

  const { variants: inputs, ...productData } = data;
  await assertBarcodesFree(inputs.map((v) => v.barcode).filter(Boolean));   // friendly early check

  const prepared = [];
  for (const v of inputs) {
    prepared.push({ ...v, barcode: v.barcode ?? (await generateBarcode()) });
  }

  const created = { productId: null };
  try {
    await inTransaction(async (session) => {
      const [product] = await Product.create([productData], { session });
      created.productId = product._id;

      const variants = await Variant.create(
        prepared.map(({ stock, ...v }) => ({ ...v, product: product._id, stock: 0 })),
        { session, ordered: true }
      );

      for (const [i, variant] of variants.entries()) {
        const qty = prepared[i].stock;
        if (qty > 0) {
          await recordMovement(
            { variantId: variant._id, type: "initial", quantity: qty, userId: user.id, reason: "Opening stock" },
            session
          );
        }
      }
    });
  } catch (err) {
    await rollbackProduct(created.productId);
    throw err;
  }

  return getById(created.productId, true);
}

export async function update(id, data) {
  const product = await Product.findById(id);
  if (!product) throw new AppError(404, "NOT_FOUND", "Product not found");
  if (data.category) await assertCategory(data.category);
  product.set(data);
  await product.save();
  return product;
}

export async function addVariant(user, productId, data) {
  if (!(await Product.exists({ _id: productId }))) {
    throw new AppError(404, "NOT_FOUND", "Product not found");
  }
  const { stock, ...rest } = data;
  if (rest.barcode) await assertBarcodesFree([rest.barcode]);
  const barcode = rest.barcode ?? (await generateBarcode());

  let variantId = null;
  try {
    await inTransaction(async (session) => {
      const [variant] = await Variant.create(
        [{ ...rest, barcode, product: productId, stock: 0 }],
        { session }
      );
      variantId = variant._id;
      if (stock > 0) {
        await recordMovement(
          { variantId, type: "initial", quantity: stock, userId: user.id, reason: "Opening stock" },
          session
        );
      }
    });
  } catch (err) {
    if (variantId) {
      await StockMovement.deleteMany({ variant: variantId });
      await Variant.deleteOne({ _id: variantId });
    }
    throw err;
  }

  return Variant.findById(variantId);
}

export async function updateVariant(id, data) {
  const variant = await Variant.findById(id);
  if (!variant) throw new AppError(404, "NOT_FOUND", "Variant not found");
  variant.set(data);
  await variant.save();          // runs the promoPrice < sellPrice check
  return variant;
}