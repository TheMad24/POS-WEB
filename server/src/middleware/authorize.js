import { AppError } from "../utils/AppError.js";

export const authorize = (...allowed) => (req, res, next) => {
  const ok = req.user.roles.some((r) => allowed.includes(r));
  if (!ok) throw new AppError(403, "FORBIDDEN", "You are not allowed to do this");
  next();
};