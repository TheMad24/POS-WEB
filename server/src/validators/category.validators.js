import { z } from "zod";
import { objectId } from "./common.js";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(60),
  parent: objectId.nullable().optional(),
});

export const updateCategorySchema = z
  .object({
    name: z.string().trim().min(1).max(60),
    parent: objectId.nullable(),
    active: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, "Nothing to update");

export const listQuerySchema = z.object({
  includeInactive: z.enum(["true", "false"]).optional(),
});