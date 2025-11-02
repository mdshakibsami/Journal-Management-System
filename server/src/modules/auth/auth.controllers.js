
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingEmail from "../../utils/sendingEmail.js";
import {
  loginUserService,
  refreshAccessTokenService,
  registerUserService,
  resetPasswordService,
  forgotPasswordService,
  resetPasswordWithTokenService,
} from "./auth.services.js";

export const registerUserController = asyncHandler(async (req, res) => {
  const { name, username, email, password } = userInfo;
  if (!name || !username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const newUser = await registerUserService(name, username, email, password);
  res
    .status(201)
    .json(new ApiResponse(201, newUser, "User registered Successfully"));
});

export const loginUserController = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;
  if (!email && !username)
    throw new ApiError(400, "Email or username is required");

  if (!password) throw new ApiError(400, "Password is required");

  const loggedInUserData = await loginUserService(email, username, password);

  const { user, tokens } = loggedInUserData;
  const { accessToken, refreshToken } = tokens;

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user, accessToken, refreshToken },
        "User logged In Successfully"
      )
    );
});

export const logoutController = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    { $unset: { refreshToken: 1 } },
    { new: true }
  );

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out Successfully"));
});

export const refreshAccessTokenController = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
    req.header("x-refresh-token") ||
    req.query?.refreshToken;
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized Request");
  }
  try {
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshAccessTokenService(incomingRefreshToken);

    const options = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Access token refreshed"
        )
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

export const resetPasswordController = asyncHandler(async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user?._id).select("+password");
    if (!user) throw new ApiError(404, "User not found");

    await resetPasswordService(user, oldPassword, newPassword);

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Password changed successfully"));
  } catch (error) {
    throw new ApiError(401, error?.message || "Something went wrong");
  }
});

//============

export const forgotPasswordController = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    const result = await forgotPasswordService(email);

    // Only send email if a user exists and a token was generated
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

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          {},
          "If that email is registered, a reset link has been sent"
        )
      );
  } catch (error) {
    return res
      .status(500)
      .json(new ApiResponse(500, {}, "Something went wrong"));
  }
});

export const resetPasswordWithTokenController = asyncHandler(
  async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token || !newPassword) {
      throw new ApiError(400, "Invalid token or password");
    }

    await resetPasswordWithTokenService(token, newPassword);

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Password has been reset successfully"));
  }
);
