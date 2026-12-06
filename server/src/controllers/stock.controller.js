import * as service from "../services/stock.service.js";
import { toStockRow } from "../utils/serialize.js";
import { ROLES } from "../config/roles.js";

export async function list(req, res) {
  const { rows, total, page, pages, summary } = await service.listStock(req.validated.query);
  const admin = req.user.roles.includes(ROLES.ADMIN);
  res.json({
    success: true,
    data: {
      items: rows.map((r) => toStockRow(r, req.user)),
      total, page, pages,
      ...(admin && { summary }),          // capital figures: admin only
    },
  });
}

export async function movements(req, res) {
  const items = await service.movementsFor(req.validated.params.id);
  res.json({ success: true, data: { movements: items } });
}