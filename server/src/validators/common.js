import { z } from "zod";

export const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

// Money: whole currency units. To support decimals later, change it here only.
export const money = z.number().int().nonnegative();

export const idParams = z.object({ id: objectId });