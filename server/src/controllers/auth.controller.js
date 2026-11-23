import * as auth from "../services/auth.service.js";
import { setAuthCookies, clearAuthCookies } from "../utils/tokens.js";
import { AppError } from "../utils/AppError.js";

export async function login(req, res) {
  const { username, password } = req.validated.body;
  const user = await auth.login(username, password);
  setAuthCookies(res, user);
  res.json({ success: true, data: { user } });
}

export async function refresh(req, res) {
  const token = req.cookies?.refresh_token;
  if (!token) throw new AppError(401, "UNAUTHENTICATED", "Please log in");
  const user = await auth.refresh(token);
  setAuthCookies(res, user);
  res.json({ success: true, data: { user } });
}

export function logout(req, res) {
  clearAuthCookies(res);
  res.json({ success: true, data: null });
}

export async function logoutAll(req, res) {
  await auth.logoutEverywhere(req.user.id);
  clearAuthCookies(res);
  res.json({ success: true, data: null });
}

export const me = (req, res) => res.json({ success: true, data: { user: req.user } });