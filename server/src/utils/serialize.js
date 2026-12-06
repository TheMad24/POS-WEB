import { ROLES } from "../config/roles.js";

const isAdmin = (user) => user.roles.includes(ROLES.ADMIN);

export function serializeVariant(variant, user) {
  const effectivePrice = variant.effectivePrice();
  const obj = variant.toObject();
  delete obj.__v;
  obj.effectivePrice = effectivePrice;
  obj.onPromo = effectivePrice !== variant.sellPrice;
  if (!isAdmin(user)) delete obj.costPrice;
  return obj;
}

export function effectivePriceOf(v, now = new Date()) {
  const promoOn = v.promoPrice != null && (!v.promoEndsAt || v.promoEndsAt > now);
  return promoOn ? v.promoPrice : v.sellPrice;
}

// One row of the stock screen. costPrice only for admins.
export function toStockRow(row, user) {
  const effectivePrice = effectivePriceOf(row);
  const out = {
    id: row._id,
    barcode: row.barcode,
    size: row.size,
    color: row.color,
    stock: row.stock,
    lowStockAt: row.lowStockAt,
    isLow: row.stock <= row.lowStockAt,
    isOut: row.stock === 0,
    sellPrice: row.sellPrice,
    effectivePrice,
    onPromo: effectivePrice !== row.sellPrice,
    product: {
      id: row.product._id,
      name: row.product.name,
      brand: row.product.brand,
      hasImages: row.product.images.length > 0,
    },
    category: row.category ? { id: row.category._id, name: row.category.name } : null,
  };
  if (isAdmin(user)) out.costPrice = row.costPrice;
  return out;
}

export function serializeSale(sale, user) {
  const obj = sale.toObject();
  delete obj.__v;
  if (isAdmin(user)) {
    obj.profit = obj.total - obj.costTotal;
  } else {
    delete obj.costTotal;
    obj.items = obj.items.map(({ unitCost, ...item }) => item);
  }
  return obj;
}