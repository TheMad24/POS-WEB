import * as service from "../services/product.service.js";
import { serializeVariant } from "../utils/serialize.js";
import { audit } from "../utils/audit.js";

export async function update(req, res) {
  const variant = await service.updateVariant(req.validated.params.id, req.validated.body);
  await audit(req.user, "variant.update", "Variant", variant._id, req.validated.body);
  res.json({ success: true, data: { variant: serializeVariant(variant, req.user) } });
}