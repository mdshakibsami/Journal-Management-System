import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  loginUserService,
  refreshAccessTokenService,
  registerUserService,
  resetPasswordService,
} from "./auth.services.js";

export const registerUserController = asyncHandler(async (req, res) => {
  const newUser = await registerUserService(req.body);
  res
    .status(201)
    .json(new ApiResponse(201, newUser, "User registered Successfully"));
});

export const loginUserController = asyncHandler(async (req, res) => {
  const loggedInUserData = await loginUserService(req.body);
  const { user, tokens } = loggedInUserData;
  const { accessToken, refreshToken } = tokens;

  const options = {
    httpOnly: true,
    secure: true,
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
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out Successfully"));
});

export const refreshAccessTokenController = asyncHandler(async (req, res) => {
  console.log("hit");
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;
  console.log(req.body.refreshToken);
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
