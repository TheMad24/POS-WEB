import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/Logger.js";

export function notFound(req, res) {
  res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Route not found" } });
}

export function errorHandler(err, req, res, next) {
  let status = 500, code = "INTERNAL_ERROR", message = "Something went wrong", details;

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (err instanceof ZodError) {
    status = 400; code = "VALIDATION_ERROR"; message = "Invalid request";
    details = err.flatten().fieldErrors;
  } else if (err.name === "ValidationError") {          // Mongoose validation
    status = 400; code = "VALIDATION_ERROR"; message = err.message;
  } else if (err.name === "CastError") {                // bad ObjectId, etc.
    status = 400; code = "BAD_ID"; message = "Invalid identifier";
  } else if (err.code === 11000) {                      // duplicate key (e.g. barcode)
    status = 409; code = "DUPLICATE"; message = "Already exists";
    details = err.keyValue;
  }

  if (status >= 500) logger.error({ err }, "Unhandled error");

  res.status(status).json({ success: false, error: { code, message, details } });
}