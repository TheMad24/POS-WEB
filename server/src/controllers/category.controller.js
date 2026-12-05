import * as service from "../services/category.service.js";
import { audit } from "../utils/audit.js";
import { ROLES } from "../config/roles.js";

export async function list(req, res) {
  const wantsInactive = req.validated.query.includeInactive === "true";
  const isAdmin = req.user.roles.includes(ROLES.ADMIN);
  const categories = await service.list(wantsInactive && isAdmin);
  res.json({ success: true, data: { categories } });
}

export async function create(req, res) {
  const category = await service.create(req.validated.body);
  await audit(req.user, "category.create", "Category", category._id, { name: category.name });
  res.status(201).json({ success: true, data: { category } });
}

export async function update(req, res) {
  const category = await service.update(req.validated.params.id, req.validated.body);
  await audit(req.user, "category.update", "Category", category._id, req.validated.body);
  res.json({ success: true, data: { category } });
}

export async function remove(req, res) {
  const category = await service.deactivate(req.validated.params.id);
  await audit(req.user, "category.deactivate", "Category", category._id);
  res.json({ success: true, data: { category } });
}