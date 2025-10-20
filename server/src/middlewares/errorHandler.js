import { ApiError } from "../utils/ApiError.js";

/**
 * Global error handler middleware for Express (MongoDB/Mongoose aware)
 */
const errorHandler = (err, req, res, next) => {
  // If headers already sent, delegate to default Express handler
  if (res.headersSent) return next(err);

  const isDev = process.env.NODE_ENV === "development";

  // Helper to build a consistent payload
  const buildPayload = (message, errors = []) => ({
    success: false,
    message: message || "Internal Server Error",
    data: null,
    errors: Array.isArray(errors) ? errors : errors ? [errors] : [],
    ...(isDev && { stack: err.stack }),
  });

  // ApiError (our own operational errors)
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(buildPayload(err.message, err.errors));
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json(buildPayload("Invalid token"));
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json(buildPayload("Token expired"));
  }

  // Mongoose ValidationError
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors || {}).map((e) => ({
      path: e.path,
      message: e.message,
      kind: e.kind,
      value: e.value,
    }));
    return res.status(400).json(buildPayload("Validation failed", details));
  }

  // Mongoose CastError (e.g., invalid ObjectId)
  if (err.name === "CastError") {
    const detail = {
      path: err.path,
      message: `Invalid ${err.path}: ${err.value}`,
      kind: err.kind,
      value: err.value,
    };
    return res.status(400).json(buildPayload("Invalid parameter", detail));
  }

  // Mongo duplicate key error
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const details = fields.map((f) => ({
      path: f,
      message: `Duplicate value for '${f}'`,
      value: err.keyValue?.[f],
      code: 11000,
    }));
    return res.status(409).json(buildPayload("Duplicate key error", details));
  }

  // General MongoServerError (other codes)
  if (err.name === "MongoServerError") {
    return res
      .status(500)
      .json(buildPayload(err.message || "Database error occurred"));
  }

  // Mongoose VersionError (optimistic concurrency)
  if (err.name === "VersionError") {
    return res.status(409).json(buildPayload("Document update conflict"));
  }

  // Default fallthrough
  const status = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  return res.status(status).json(buildPayload(err.message));
};

export default errorHandler;
