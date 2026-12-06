import { z } from "zod";
import { objectId } from "./common.js";

export const stockQuery = z.object({
  q: z.string().trim().max(60).optional(),
  category: objectId.optional(),
  filter: z.enum(["low", "out"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export const barcodeParams = z.object({
  code: z.string().trim().min(1).max(64),
});