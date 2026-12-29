import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingEmail, { verifySmtp } from "../../utils/sendingEmail.js";
import { isEmailDeliveryEnabled } from "../../utils/emailClient.js";
import {
  isValidPassword,
  PASSWORD_REQUIREMENTS_MESSAGE,
} from "../../utils/password.js";
import {
  loginUserService,
  refreshAccessTokenService,
  registerUserService,
  resetPasswordService,
  forgotPasswordService,
  resetPasswordWithTokenService,
  verifyAccountService,
} from "./auth.services.js";

const getAuthCookieOptions = (maxAge) => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge,
  };
};

const registerUserController = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  if (!isValidPassword(password)) {
    throw new ApiError(400, PASSWORD_REQUIREMENTS_MESSAGE);
  }

  await registerUserService(name, username, email, password);
  const message = isEmailDeliveryEnabled()
    ? "Account created. Please verify your email."
    : "Account created and verified successfully";
  return res.status(201).json(new ApiResponse(201, {}, message));
});

const verifyAccountController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  if (!token) throw new ApiError(400, "Invalid request");

  await verifyAccountService(token);

  return res.redirect(`${process.env.FRONTEND_URL}/auth/verify-success`);
});

const smtpVerifyController = asyncHandler(async (req, res) => {
  const result = await verifySmtp();
  if (result.ok) {
    return res.status(200).json(new ApiResponse(200, {}, "SMTP reachable"));
  }

  throw new ApiError(500, `SMTP verify failed: ${result.error?.message || "unknown error"}`);
});

const loginUserController = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (!email && !username)
    throw new ApiError(400, "Email or username is required");

  if (!password) throw new ApiError(400, "Password is required");

  const loggedInUserData = await loginUserService(email, username, password);

  const { user, tokens } = loggedInUserData;
  const { accessToken, refreshToken } = tokens;

  // Get cookie expiry times from .env (in milliseconds)
  const accessTokenMaxAge =
    parseInt(process.env.ACCESS_TOKEN_COOKIE_MAX_AGE) || 15 * 60 * 1000; // 15 min default
  const refreshTokenMaxAge =
    parseInt(process.env.REFRESH_TOKEN_COOKIE_MAX_AGE) ||
    7 * 24 * 60 * 60 * 1000; // 7 days default

  return res
    .status(200)
    .cookie("accessToken", accessToken, getAuthCookieOptions(accessTokenMaxAge))
    .cookie("refreshToken", refreshToken, {
      ...getAuthCookieOptions(refreshTokenMaxAge),
      maxAge: refreshTokenMaxAge,
    })
    .json(new ApiResponse(200, { user }, "User logged in successfully"));
});

const getMeController = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }

  // Return minimal user info (no sensitive data)
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: {
          _id: req.user._id,
          username: req.user.username,
          email: req.user.email,
          name: req.user.name,
          role: req.user.role,
          profileImage: req.user.profileImage,
        },
      },
      "User data fetched successfully"
    )
  );
});

const logoutController = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { refreshToken: 1 } },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out Successfully"));
});

const refreshAccessTokenController = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
    req.query?.refreshToken;
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshAccessTokenService(incomingRefreshToken);

    // Get cookie expiry times from .env (in milliseconds)
    const accessTokenMaxAge =
      parseInt(process.env.ACCESS_TOKEN_COOKIE_MAX_AGE) || 15 * 60 * 1000; // 15 min default
    const refreshTokenMaxAge =
      parseInt(process.env.REFRESH_TOKEN_COOKIE_MAX_AGE) ||
      7 * 24 * 60 * 60 * 1000; // 7 days default

    return res
      .status(200)
      .cookie("accessToken", accessToken, getAuthCookieOptions(accessTokenMaxAge))
      .cookie("refreshToken", newRefreshToken, {
        ...getAuthCookieOptions(refreshTokenMaxAge),
        maxAge: refreshTokenMaxAge,
      })
      .json(new ApiResponse(200, {}, "Access token refreshed"));
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

const resetPasswordController = asyncHandler(async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      throw new ApiError(400, "Old and new passwords are required");
    }
    if (!isValidPassword(newPassword)) {
      throw new ApiError(400, PASSWORD_REQUIREMENTS_MESSAGE);
    }

    const user = await User.findById(req.user?._id).select("+password");
    if (!user) throw new ApiError(404, "User not found");

    await resetPasswordService(user, oldPassword, newPassword);

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Password changed successfully"));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, error?.message || "Something went wrong");
  }
});

const forgotPasswordController = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    // Always return same message to prevent user enumeration
    const result = await forgotPasswordService(email);

    if (result && result.token) {
      const options = {
        email,
        subject: "Password Reset",
        route: "reset-password",
        token: result.token,
        userId: result.userId,
      };
      await sendingEmail(options);
    }

    // Return same message regardless of whether user exists
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "If an account exists with that email, a password reset link will be sent"
        )
      );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Password reset request failed");
  }
});

const resetPasswordWithTokenController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  if (!token || !newPassword) {
    throw new ApiError(400, "Invalid token or password");
  }

  if (!isValidPassword(newPassword)) {
    throw new ApiError(400, PASSWORD_REQUIREMENTS_MESSAGE);
  }

  await resetPasswordWithTokenService(token, newPassword);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password has been reset successfully"));
});

export {
  registerUserController,
  verifyAccountController,
  smtpVerifyController,
  loginUserController,
  logoutController,
  refreshAccessTokenController,
  resetPasswordController,
  forgotPasswordController,
  resetPasswordWithTokenController,
  getMeController,
};
