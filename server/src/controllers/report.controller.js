import * as service from "../services/report.service.js";

export async function summary(req, res) {
  const data = await service.summary(req.user, req.validated.query);
  res.json({ success: true, data });
}