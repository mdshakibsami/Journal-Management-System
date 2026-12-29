import { ApiError } from "../utils/ApiError.js";

/**
 * Global error handler middleware for Express (MongoDB/Mongoose aware)
 */
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const isDev = process.env.NODE_ENV === "development";

  const buildPayload = (message, errors = []) => ({
    success: false,
    message: message || "Internal Server Error",
    data: null,
    errors: Array.isArray(errors) ? errors : errors ? [errors] : [],
    ...(isDev && { stack: err.stack }),
  });

  if (err instanceof ApiError) {
    return res
      .status(err.statusCode)
      .json(buildPayload(err.message, err.errors));
  }

  if (err.name === "MulterError") {
    const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file is too large"
        : err.message || "File upload failed";
    return res.status(statusCode).json(buildPayload(message));
  }

  if (err.name === "FileValidationError") {
    return res.status(400).json(buildPayload(err.message));
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json(buildPayload("Invalid token"));
  }
  if (err.name === "TokenExpiredError") {
    return res.status(401).json(buildPayload("Token expired"));
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors || {}).map((e) => ({
      path: e.path,
      message: e.message,
      kind: e.kind,
      value: e.value,
    }));
    return res.status(400).json(buildPayload("Validation failed", details));
  }

  if (err.name === "CastError") {
    const detail = {
      path: err.path,
      message: `Invalid ${err.path}: ${err.value}`,
      kind: err.kind,
      value: err.value,
    };
    return res
      .status(400)
      .json(buildPayload("Invalid parameter", detail));
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const details = fields.map((f) => ({
      path: f,
      message: `Duplicate value for '${f}'`,
      value: err.keyValue?.[f],
      code: 11000,
    }));
    return res
      .status(409)
      .json(buildPayload("Duplicate key error", details));
  }

  if (err.name === "MongoServerError") {
    return res
      .status(500)
      .json(
        buildPayload(
          isDev
            ? err.message || "Database error occurred"
            : "Internal Server Error",
        ),
      );
  }

  if (err.name === "VersionError") {
    return res.status(409).json(buildPayload("Document update conflict"));
  }

  const status =
    err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const message =
    status >= 500 && !isDev
      ? "Internal Server Error"
      : err.message || "Internal Server Error";

  return res.status(status).json(buildPayload(message));
};

export default errorHandler;
