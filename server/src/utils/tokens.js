import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const sign = (user, secret, expiresIn) =>
  jwt.sign({ sub: user.id, tv: user.tokenVersion }, secret, { expiresIn });

export const verifyAccess = (t) => jwt.verify(t, env.JWT_ACCESS_SECRET);
export const verifyRefresh = (t) => jwt.verify(t, env.JWT_REFRESH_SECRET);

const base = { httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax" };

export function setAuthCookies(res, user) {
  res.cookie("access_token", sign(user, env.JWT_ACCESS_SECRET, `${env.ACCESS_TTL_MIN}m`), {
    ...base, path: "/", maxAge: env.ACCESS_TTL_MIN * 60 * 1000,
  });
  res.cookie("refresh_token", sign(user, env.JWT_REFRESH_SECRET, `${env.REFRESH_TTL_DAYS}d`), {
    ...base, path: "/api/auth", maxAge: env.REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie("access_token", { ...base, path: "/" });
  res.clearCookie("refresh_token", { ...base, path: "/api/auth" });
}