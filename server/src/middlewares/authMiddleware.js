import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";

export const verifyJWT = asyncHandler(async (req, _, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) throw new ApiError(401, "Unauthorized request");

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decoded._id).select(
      "-password -refreshToken"
    );
    if (!user) throw new ApiError(401, "Invalid access token");
    req.user = user.toObject ? user.toObject() : user;
    delete req.user.password;
    next();
  } catch (err) {
    throw new ApiError(401, err.message || "Invalid access token");
  }
});

// Must run after verifyJWT
export const adminMiddleware = (req, _, next) => {
  console.log(req.user);
  if (!req.user || req.user.role !== "admin") {
    throw new ApiError(403, "Your are not authorized to perform this action");
  }
  next();
};

// editor and admin middleware, must run after verifyJWT
export const editorOrAdminMiddleware = (req, _, next) => {
  if (!req.user) {
    throw new ApiError(403, "Unauthorized");
  }

  console.log("Hit edirot admin");
  if (req.user.role === "admin") return next();
  console.log("visite admin")
  if (req.user.role === "editor") return next();
  console.log("visite editor")

  throw new ApiError(403, "Only editors or admins can perform this action ");
};
