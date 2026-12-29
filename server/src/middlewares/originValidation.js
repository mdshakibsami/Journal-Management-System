import { ApiError } from "../utils/ApiError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const getAllowedOrigins = () =>
  String(process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const getRequestOrigin = (req) => {
  const origin = req.get("origin");
  if (origin) return origin.trim().replace(/\/+$/, "");

  const referer = req.get("referer");
  if (!referer) return "";
  try {
    return new URL(referer).origin;
  } catch {
    return "";
  }
};

export const originValidation = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();

  const hasAuthCookie = Boolean(
    req.cookies?.accessToken || req.cookies?.refreshToken,
  );
  if (!hasAuthCookie) return next();

  const requestOrigin = getRequestOrigin(req);
  if (!requestOrigin) {
    return next(
      new ApiError(
        403,
        "Origin or Referer header is required for authenticated state-changing requests",
      ),
    );
  }

  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.length === 0) {
    return next(new ApiError(500, "Server origin configuration is missing"));
  }

  if (!allowedOrigins.includes(requestOrigin)) {
    return next(new ApiError(403, "Request origin is not allowed"));
  }

  return next();
};
