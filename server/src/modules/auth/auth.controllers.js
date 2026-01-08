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
  verifyAccountService,
} from "./auth.services.js";

const registerUserController = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!passwordRegex.test(password)) {
    throw new ApiError(
      400,
      "Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 lowercase letter, and 1 number"
    );
  }

  await registerUserService(name, username, email, password);
  res
    .status(201)
    .json(
      new ApiResponse(201, {}, "A verification token is sent to your email")
    );
});

const verifyAccountController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  if (!token) throw new ApiError(400, "Invalid request");

  await verifyAccountService(token);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Your account is verified"));
});

const loginUserController = asyncHandler(async (req, res) => {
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

const getMeController = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    // Return minimal info
    res.json({
      user: {
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const logoutController = asyncHandler(async (req, res) => {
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

const refreshAccessTokenController = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken ||
    req.body?.refreshToken ||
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

const resetPasswordController = asyncHandler(async (req, res) => {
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

const forgotPasswordController = asyncHandler(async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) throw new ApiError(400, "Email is required");

    const result = await forgotPasswordService(email);
    console.log(result);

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
      .json(new ApiResponse(200, {}, "Reset mail is send to your email."));
  } catch (error) {
    return res
      .status(500)
      .json(new ApiResponse(500, {}, "Something went wrong"));
  }
});

const resetPasswordWithTokenController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  if (!token || !newPassword) {
    throw new ApiError(400, "Invalid token or password");
  }

  await resetPasswordWithTokenService(token, newPassword);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password has been reset successfully"));
});

export {
  registerUserController,
  verifyAccountController,
  loginUserController,
  logoutController,
  refreshAccessTokenController,
  resetPasswordController,
  forgotPasswordController,
  resetPasswordWithTokenController,
  getMeController,
};
