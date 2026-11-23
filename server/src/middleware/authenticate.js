import {User} from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccess } from "../utils/tokens.js";

export async function authenticate(req, res, next) {
  const token = req.cookies?.access_token;
  if (!token) throw new AppError(401, "UNAUTHENTICATED", "Please log in");

  let payload;
  try { payload = verifyAccess(token); }
  catch { throw new AppError(401, "TOKEN_INVALID", "Session expired"); }

  const user = await User.findById(payload.sub);
  if (!user || !user.active || user.tokenVersion !== payload.tv) {
    throw new AppError(401, "TOKEN_INVALID", "Session expired");
  }

  req.user = user;
  next();
}