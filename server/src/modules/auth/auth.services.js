import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import bcrypt from "bcrypt";

// Shared Code
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    // console.log("generated", accessToken, refreshToken);

    user.refreshToken = refreshToken;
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

export const registerUserService = async (name, username, email, password) => {
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    throw new ApiError(409, "User with this email or username already exists");
  }

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    password,
    email,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return createdUser;
};

export const loginUserService = async (email, username, password) => {
  const user = await User.findOne({ $or: [{ email }, { username }] }).select(
    "+password"
  );

  if (!user) throw new ApiError(401, "Invalid credentials");

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) throw new ApiError(401, "Invalid credentials");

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

export const refreshAccessTokenService = async (refreshToken) => {
  try {
    const decodedToken = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
    const user = await User.findById(decodedToken?._id);

    if (!user) throw new ApiError(401, "Invalid refresh token");

    if (refreshToken !== user?.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or invalid");
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    return { accessToken, refreshToken: newRefreshToken };
  } catch (err) {
    if (err.name === "TokenExpiredError")
      throw new ApiError(401, "Refresh token expired");
    throw new ApiError(401, err.message || "Invalid refresh token");
  }
};

export const resetPasswordService = async (user, oldPassword, newPassword) => {
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid old password");
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return;
};

export const forgotPasswordService = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) return null;

  // create raw token and hashed version to store
  const token = crypto.randomBytes(32).toString("hex");

  const expireMinutes =
    Number(process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES) || 15;
  const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

  user.resetPasswordToken = token;
  user.resetPasswordExpires = expires;
  await user.save({ validateBeforeSave: false });

  return { token, expires, userId: user._id };
};

export const resetPasswordWithTokenService = async (token, password) => {
  if (!token || !password)
    throw new ApiError(400, "token and newPassword are required");

  const user = await User.findOne({ resetPasswordToken: token });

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
  user.refreshToken = undefined; // invalidate refresh token(s)

  await user.save({ validateBeforeSave: false });

  return;
};
