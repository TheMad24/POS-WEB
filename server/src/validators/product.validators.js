import { z } from "zod";
import { objectId, money } from "./common.js";

const barcode = z.string().trim().regex(/^[A-Za-z0-9._-]{4,40}$/, "Barcode: 4-40 letters, digits, . _ -");
const promoRule = (v) => v.promoPrice == null || v.promoPrice < v.sellPrice;
const promoMsg = { message: "promoPrice must be lower than sellPrice", path: ["promoPrice"] };

// ---- variants
export const createVariantSchema = z
  .object({
    size: z.string().trim().min(1).max(20),
    color: z.string().trim().min(1).max(30),
    barcode: barcode.optional(),                       // omitted = generated
    costPrice: money,
    sellPrice: money,
    promoPrice: money.nullable().optional(),
    promoEndsAt: z.coerce.date().nullable().optional(),
    stock: z.number().int().min(0).default(0),         // opening stock
    lowStockAt: z.number().int().min(0).default(2),
  })
  .refine(promoRule, promoMsg);

export const updateVariantSchema = z
  .strictObject({                                      // unknown keys (like "stock") are rejected
    size: z.string().trim().min(1).max(20),
    color: z.string().trim().min(1).max(30),
    barcode,
    costPrice: money,
    sellPrice: money,
    promoPrice: money.nullable(),
    promoEndsAt: z.coerce.date().nullable(),
    lowStockAt: z.number().int().min(0),
    active: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, "Nothing to update");

// ---- products
export const createProductSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    brand: z.string().trim().max(60).default(""),
    category: objectId,
    description: z.string().trim().max(2000).default(""),
    images: z.array(z.string().trim().min(1)).max(10).default([]),
    variants: z.array(createVariantSchema).min(1).max(100),
  })
  .refine(
    (d) => new Set(d.variants.map((v) => `${v.size.toLowerCase()}|${v.color.toLowerCase()}`)).size === d.variants.length,
    { message: "Two variants have the same size and color", path: ["variants"] }
  )
  .refine(
    (d) => {
      const codes = d.variants.map((v) => v.barcode).filter(Boolean);
      return new Set(codes).size === codes.length;
    },
    { message: "Two variants have the same barcode", path: ["variants"] }
  );

export const updateProductSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(120),
    brand: z.string().trim().max(60),
    category: objectId,
    description: z.string().trim().max(2000),
    images: z.array(z.string().trim().min(1)).max(10),
    active: z.boolean(),
  })
  .partial()
  .refine((d) => Object.keys(d).length > 0, "Nothing to update");

export const listProductsQuery = z.object({
  q: z.string().trim().max(60).optional(),
  category: objectId.optional(),
  includeInactive: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});