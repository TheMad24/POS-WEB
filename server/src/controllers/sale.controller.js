import * as service from "../services/sale.service.js";
import { serializeSale } from "../utils/serialize.js";
import { ROLES } from "../config/roles.js";

export async function create(req, res) {
  const sale = await service.checkout(req.user, req.validated.body);
  res.status(201).json({ success: true, data: { sale: serializeSale(sale, req.user) } });
}

export async function get(req, res) {
  const sale = await service.getById(req.user, req.validated.params.id);
  res.json({ success: true, data: { sale: serializeSale(sale, req.user) } });
}

export async function list(req, res) {
  const { summary, ...rest } = await service.list(req.user, req.validated.query);
  const admin = req.user.roles.includes(ROLES.ADMIN);
  res.json({
    success: true,
    data: {
      ...rest,
      summary: {
        count: summary.count,
        total: summary.total,
        ...(admin && { profit: summary.total - summary.costTotal }),
      },
    },
  });
}