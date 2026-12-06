import * as service from "../services/product.service.js";
import { serializeVariant } from "../utils/serialize.js";
import { audit } from "../utils/audit.js";
import { ROLES } from "../config/roles.js";

const isAdmin = (user) => user.roles.includes(ROLES.ADMIN);

const detail = (product, variants, user) => ({
  product,
  variants: variants.map((v) => serializeVariant(v, user)),
});

export async function list(req, res) {
  const query = req.validated.query;
  const result = await service.list({
    ...query,
    includeInactive: query.includeInactive === "true" && isAdmin(req.user),
  });
  res.json({ success: true, data: result });
}

export async function get(req, res) {
  const { product, variants } = await service.getById(req.validated.params.id, isAdmin(req.user));
  res.json({ success: true, data: detail(product, variants, req.user) });
}

export async function create(req, res) {
  const { product, variants } = await service.create(req.user, req.validated.body);
  await audit(req.user, "product.create", "Product", product._id, {
    name: product.name, variants: variants.length,
  });
  res.status(201).json({ success: true, data: detail(product, variants, req.user) });
}

export async function update(req, res) {
  const product = await service.update(req.validated.params.id, req.validated.body);
  await audit(req.user, "product.update", "Product", product._id, req.validated.body);
  res.json({ success: true, data: { product } });
}

export async function addVariant(req, res) {
  const variant = await service.addVariant(req.user, req.validated.params.id, req.validated.body);
  await audit(req.user, "variant.create", "Variant", variant._id, { barcode: variant.barcode });
  res.status(201).json({ success: true, data: { variant: serializeVariant(variant, req.user) } });
}