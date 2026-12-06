import { env } from "../config/env.js";

const TZ = env.SHOP_TIMEZONE;

// "2026-12-06" for the shop's current day
export const today = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);

function offsetMinutes(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const n = (t) => Number(parts.find((p) => p.type === t).value);
  const asUTC = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  return (asUTC - date.getTime()) / 60000;
}

function startOfDay(dateStr) {
  const guess = new Date(`${dateStr}T00:00:00Z`);
  return new Date(guess.getTime() - offsetMinutes(guess) * 60000);
}

// The UTC instants where the shop's day starts and ends
export function dayRange(dateStr) {
  const next = new Date(new Date(`${dateStr}T00:00:00Z`).getTime() + 86400000)
    .toISOString().slice(0, 10);
  return { start: startOfDay(dateStr), end: startOfDay(next) };
}