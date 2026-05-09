import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

// Shared Code
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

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

const registerUserService = async (name, username, email, password) => {
  
  console.log("Just got here", name,email,username,password)
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    if (!existingUser.isVerified) {
      // Delete unverified user to allow re-registration
      await User.findByIdAndDelete(existingUser._id);
    } else {
      throw new ApiError(409, "User with this email or username already exists");
    }
  }
  console.log("before creating user")

  const user = await User.create({
    name,
    username: username.toLowerCase(),
    password,
    email,
    isVerified: true,
  });
  console.log("After creating user")
  
  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );
  console.log("After creating user",createdUser)
  
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }
  
  // Email verification is disabled for now.
  // const token = crypto.randomBytes(32).toString("hex");
  // const expireMinutes =
  // Number(process.env.RESET_VERIFY_PROFILE_TOKEN_EXPIRE_MINUTES) || 15;
  // const expires = new Date(Date.now() + expireMinutes * 60 * 1000);
  // console.log("token",token,expireMinutes,expires)
  //
  // user.verificationToken = token;
  // user.verificationTokenExpires = expires;
  // const saveUser = await user.save({ validateBeforeSave: false });
  //
  // console.log("user is saved ", saveUser)
  //
  // const options = {
  //   email: user.email,
  //   subject: "Verify your profile",
  //   route: "verify",
  //   token: token,
  // };
  // console.log("These are the options",options)
  // try {
  //   const afterEmail = await sendingEmail(options);
  //   console.log("Email sent successfully:", afterEmail)
  // } catch (emailError) {
  //   console.error("❌ Email sending failed:", emailError.message);
  //   console.error("Full error:", emailError);
  //   throw new ApiError(500, `Email sending failed: ${emailError.message}`);
  // }

  return createdUser;
};

const verifyAccountService = async (token) => {
  const user = await User.findOne({
    $and: [
      { verificationToken: token },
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

    if (refreshToken !== user?.refreshToken) {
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

  user.resetPasswordToken = token;
  user.resetPasswordExpires = expires;
  await user.save({ validateBeforeSave: false });

  return { token, expires, userId: user._id };
};

const resetPasswordWithTokenService = async (token, password) => {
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

export {
  registerUserService,
  verifyAccountService,
  loginUserService,
  refreshAccessTokenService,
  resetPasswordService,
  forgotPasswordService,
  resetPasswordWithTokenService,
};
