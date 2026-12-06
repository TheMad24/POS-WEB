import mongoose from "mongoose";
import { env } from "../config/env.js";


export async function inTransaction(fn) {
  if (env.USE_TRANSACTIONS !== "true") return fn(undefined);

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}