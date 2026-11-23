import mongoose from "mongoose";
import { env } from "../config/env.js";
import { logger } from "../utils/Logger.js";

export async function connectDB() {
    mongoose.connection.on("disconnected", () => { logger.warn("MongoDB disconnected"); });
    mongoose.connection.on("error", (err) => { logger.error({ err } , "MongoDB error"); });
    await mongoose.connect(env.MONGODB_URI);
    logger.info("MongoDB connected");
}

export async function disconnectDB() {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected");
}