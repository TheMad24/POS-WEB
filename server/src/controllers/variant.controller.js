import * as service from "../services/product.service.js";
import { serializeVariant } from "../utils/serialize.js";
import { audit } from "../utils/audit.js";
import { findByBarcode } from "../services/stock.service.js";

export async function update(req, res) {
  const variant = await service.updateVariant(req.validated.params.id, req.validated.body);
  await audit(req.user, "variant.update", "Variant", variant._id, req.validated.body);
  res.json({ success: true, data: { variant: serializeVariant(variant, req.user) } });
}

export async function byBarcode(req, res) {
  const variant = await findByBarcode(req.validated.params.code);
  res.json({ success: true, data: { variant: serializeVariant(variant, req.user) } });
}