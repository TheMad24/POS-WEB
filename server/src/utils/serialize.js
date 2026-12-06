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