import {User} from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { verifyRefresh } from "../utils/tokens.js";

// Used when the username doesn't exist, so the response time is the same
const DUMMY_HASH = await hashPassword("not-a-real-password");

export async function login(username, password) {
  const user = await User.findOne({ username }).select("+passwordHash");
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.active || !ok) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Wrong username or password");
  }
  return user;
}

export async function refresh(token) {
  let payload;
  try { payload = verifyRefresh(token); }
  catch { throw new AppError(401, "TOKEN_INVALID", "Session expired"); }

  const user = await User.findById(payload.sub);
  if (!user || !user.active || user.tokenVersion !== payload.tv) {
    throw new AppError(401, "TOKEN_INVALID", "Session expired");
  }
  return user;
}

export const logoutEverywhere = (userId) =>
  User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });