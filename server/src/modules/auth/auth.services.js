import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import sendingEmail from "../../utils/sendingEmail.js";
import { isEmailDeliveryEnabled } from "../../utils/emailClient.js";
import { hashToken, tokenMatchesHash } from "../../utils/tokenHash.js";
import { logger } from "../../utils/logger.js";

// Shared Code
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = hashToken(refreshToken);
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating refresh and access token"
    );
  }
};

// All the services

const registerUserService = async (name, username, email, password) => {
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    if (!existingUser.isVerified) {
      // Delete unverified user to allow re-registration
      await User.findByIdAndDelete(existingUser._id);
    } else {
      throw new ApiError(409, "User with this email or username already exists");
    }
  }
  const emailDeliveryEnabled = isEmailDeliveryEnabled();
  const user = await User.create({
    name,
    username: username.toLowerCase(),
    password,
    email,
    isVerified: !emailDeliveryEnabled,
  });

  if (emailDeliveryEnabled) {
    const token = crypto.randomBytes(32).toString("hex");
    const expireMinutes =
      Number(process.env.RESET_VERIFY_PROFILE_TOKEN_EXPIRE_MINUTES) || 15;
    user.verificationToken = hashToken(token);
    user.verificationTokenExpires = new Date(
      Date.now() + expireMinutes * 60 * 1000,
    );
    await user.save({ validateBeforeSave: false });

    try {
      await sendingEmail({
        email: user.email,
        subject: "Verify your profile",
        route: "verify",
        token,
      });
    } catch (error) {
      logger.error(
        { err: error, userId: user._id.toString() },
        "Failed to send verification email",
      );
      throw new ApiError(502, "Unable to send verification email");
    }
  }

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return createdUser;
};

const verifyAccountService = async (token) => {
  const user = await User.findOne({
    $and: [
      { verificationToken: hashToken(token) },
      { verificationTokenExpires: { $gte: Date.now() } },
    ],
  });

  if (!user) throw new ApiError(400, "Invalid or expired verification token");

  try {
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return;
  } catch (err) {
    throw new ApiError(500, "Server error during account verification");
  }
};

const loginUserService = async (email, username, password) => {
  const user = await User.findOne({ $or: [{ email }, { username }] }).select(
    "+password"
  );

  if (!user) throw new ApiError(401, "Invalid credentials");

  if (!user.isVerified)
    throw new ApiError(401, "Please verify your account,Check your email.");

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) throw new ApiError(401, "Invalid credentials");

  if (!user.isActive || user.isBanned) {
    throw new ApiError(403, "Your account has been deactivated or banned");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
    user._id
  );

  user.lastLogin = new Date();
  await user.save();

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  return { user: loggedInUser, tokens: { accessToken, refreshToken } };
};

const refreshAccessTokenService = async (refreshToken) => {
  try {
    const decodedToken = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken?._id).select("+refreshToken");

    if (!user) throw new ApiError(401, "Invalid refresh token");

    if (!tokenMatchesHash(refreshToken, user?.refreshToken)) {
      throw new ApiError(401, "Refresh token is expired or invalid");
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    return { accessToken, refreshToken: newRefreshToken };
  } catch (err) {
    throw new ApiError(401, err.message || "Invalid refresh token");
  }
};

const resetPasswordService = async (user, oldPassword, newPassword) => {
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid old password");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });
  await User.updateOne({ _id: user._id }, { $unset: { refreshToken: 1 } });

  return;
};

const forgotPasswordService = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) throw new ApiError(400, "No valid user with this email");

  // create raw token and hashed version to store
  const token = crypto.randomBytes(32).toString("hex");

  const expireMinutes =
    Number(process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES) || 15;
  const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

  user.resetPasswordToken = hashToken(token);
  user.resetPasswordExpires = expires;
  await user.save({ validateBeforeSave: false });

  return { token, expires, userId: user._id };
};

const resetPasswordWithTokenService = async (token, password) => {
  if (!token || !password)
    throw new ApiError(400, "token and newPassword are required");

  const user = await User.findOne({
    resetPasswordToken: hashToken(token),
  });

  if (
    !user ||
    !user.resetPasswordExpires ||
    user.resetPasswordExpires.getTime() < Date.now()
  ) {
    throw new ApiError(400, "Invalid or expired reset token");
  }
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save({ validateBeforeSave: false });
  await User.updateOne({ _id: user._id }, { $unset: { refreshToken: 1 } });

  return;
};

export {
  registerUserService,
  verifyAccountService,
  loginUserService,
  refreshAccessTokenService,
  resetPasswordService,
  forgotPasswordService,
  resetPasswordWithTokenService,
};
