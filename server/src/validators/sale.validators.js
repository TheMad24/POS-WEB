import { z } from "zod";
import { objectId, money } from "./common.js";

export const checkoutSchema = z.object({
  items: z
    .array(z.object({ variantId: objectId, quantity: z.number().int().min(1).max(1000) }))
    .min(1)
    .max(100),
  discount: money.default(0),
  payment: z.object({ method: z.literal("cash"), received: money }),
});

export const salesQuery = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date")
    .optional(),
  cashier: objectId.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});