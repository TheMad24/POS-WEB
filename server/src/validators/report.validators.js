import { z } from "zod";
import { objectId } from "./common.js";

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");

export const summaryQuery = z
  .object({
    from: day.optional(),
    to: day.optional(),
    cashier: objectId.optional(),
  })
  .refine((q) => !(q.from && q.to) || q.from <= q.to, {
    message: "from must not be after to",
    path: ["from"],
  })
  .refine(
    (q) => !(q.from && q.to) || (Date.parse(q.to) - Date.parse(q.from)) / 86400000 <= 365,
    { message: "Range too large (max 366 days)", path: ["to"] }
  );