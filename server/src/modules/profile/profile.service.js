import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import sendingEmail from "../../utils/sendingEmail.js";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// ==================== CLOUDINARY IMPORTS ====================
import { uploadFileToCloudinary } from "../../Cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";

// ==================== FILE STORAGE MIGRATION ====================
// IMPORTANT: This module has been migrated from local disk storage to Cloudinary
//
// OLD BEHAVIOR (Commented Out):
// - Profile images stored in: /server/uploads/profile/
// - Files stored as local relative paths: "uploads/profile/avatar-timestamp.jpg"
// - Deletion used: fs.unlinkSync()
//
// NEW BEHAVIOR (Currently Active):
// - Profile images stored on Cloudinary: https://res.cloudinary.com/cloud_name/.../
// - Files stored as Cloudinary URLs (secure_url)
// - Deletion uses Cloudinary API
// - Folder structure: /JMS/profiles
//
// ACCESSING PROFILE IMAGES:
// - Stored in User.profileImage field as Cloudinary URL
// - API responses include the Cloudinary URL
// - Frontend can display images directly from Cloudinary URLs
// ============================================================

const getUserProfileServices = async (id) => {
  try {
    const projection =
      "-password -refreshToken -resetPasswordToken -resetPasswordExpires -verificationToken";
    const foundUser = await User.findById(id).select(projection).lean();

    console.log(foundUser)
    if (!foundUser) throw new ApiError(404, "User not found");

    return foundUser;
  } catch (err) {
    throw new ApiError(500, "Server Error");
  }
};

const verifyEmailSendService = async (id) => {
  try {
    const user = await User.findById(id);
    if (!user) throw new ApiError("400", "Invalid user");

    const token = crypto.randomBytes(32).toString("hex");
    const expireMinutes =
      Number(process.env.RESET_VERIFY_PROFILE_TOKEN_EXPIRE_MINUTES) || 15;
    const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

    user.verificationToken = token;
    user.verificationTokenExpires = expires;
    await user.save({ validateBeforeSave: false });

    const options = {
      email: user.email,
      subject: "Verify your profile",
      route: "verify-email",
      token: token,
      //   userId: user._id,
    };
    await sendingEmail(options);

    return;
  } catch (err) {
    throw new ApiError(500, "Server Error ..");
  }
};

const updateUserProfileService = async (userId, updatedInfo) => {
  const { name, username, bio, organization, ORCID, expertise, socialLinks } =
    updatedInfo;

  const existingUser = await User.findOne(userId);
  const existingUserWithUsername = await User.findOne({ username });

  // console.log(existingUserWithUsername._id.toString(), "\n", existingUser._id.toString());

  if (existingUser._id.toString() !== existingUserWithUsername._id.toString()) {
    throw new ApiError(409, "User with this username already exists");
  }

  // Update object
  const updateData = {};

  if (name) updateData.name = name.trim();
  if (username) updateData.username = username.trim();
  if (bio) updateData.bio = bio.trim();
  if (organization) updateData.organization = organization.trim();
  if (ORCID) updateData.ORCID = ORCID.trim();
  if (expertise && Array.isArray(expertise)) updateData.expertise = expertise;
  if (
    socialLinks &&
    typeof socialLinks === "object" &&
    !Array.isArray(socialLinks)
  ) {
    updateData.socialLinks = socialLinks;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true }
  ).select("emailVerificationToken");

  if (!updatedUser)
    throw new ApiError(400, "Something went wrong while updating");

  return true;
};

const uploadAvatarService = async (userId, file) => {
  if (!file) throw new ApiError(400, "No avatar file uploaded");

  const user = await User.findById(userId).select("profileImage");
  if (!user) throw new ApiError(404, "User not found");

  try {
    // ==================== NEW CLOUDINARY UPLOAD ====================
    // Delete old profile image if exists
    if (user.profileImage && user.profileImage.includes("cloudinary.com")) {
      await deleteFileIfExists(user.profileImage, "image");
    }

    // Upload new avatar
    const uploadResult = await uploadFileToCloudinary(
      file,
      "JMS/profiles",
      "image"
    );

    const profileImageUrl = uploadResult.url;

    // Save to database
    user.profileImage = profileImageUrl;
    await user.save({ validateBeforeSave: false });

    // Return minimal payload so the client can update without another fetch
    return { profileImage: user.profileImage };
  } catch (err) {
    throw new ApiError(500, "Server error during uploading avatar: " + err.message);
  }
};


const sendingChangeEmailService = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) throw new ApiError(400, "Invalid Request");

  // create raw token and hashed version to store
  const token = crypto.randomBytes(32).toString("hex");

  const expireMinutes =
    Number(process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES) || 15;
  const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

  user.emailChangeToken = token;
  user.emailChangeTokenExpires = expires;
  await user.save({ validateBeforeSave: false });

  return { token, expires, userId: user._id };
};

const resetEmailWithTokenService = async (token, newEmail) => {
  const user = await User.findOne({
    $and: [
      { emailChangeToken: token },
      { emailChangeTokenExpires: { $gte: Date.now() } },
    ],
  });

  if (!user) throw new ApiError(400, "Invalid or expired verification token");

  user.emailChangeToken = undefined;
  user.emailChangeTokenExpires = undefined;

  // create raw token
  const newToken = crypto.randomBytes(32).toString("hex");

  const expireMinutes =
    Number(process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES) || 15;
  const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

  user.newEmailChangeToken = newToken;
  user.newEmailChangeTokenExpires = expires;
  user.pendingEmail = newEmail;
  await user.save({ validateBeforeSave: false });

  return { token: newToken, expires, userId: user._id };
};

const newEmailVerifyService = async (token) => {
  const user = await User.findOne({
    $and: [
      { newEmailChangeToken: token },
      { newEmailChangeTokenExpires: { $gte: Date.now() } },
    ],
  });

  if (!user) throw new ApiError(400, "Invalid Token ");

  user.newEmailChangeToken = undefined;
  user.newEmailChangeTokenExpires = undefined;
  user.email = user.pendingEmail;
  user.pendingEmail = undefined;
  await user.save({ validateBeforeSave: false });

  return;
};

export {
  getUserProfileServices,
  verifyEmailSendService,
  updateUserProfileService,
  uploadAvatarService,
  newEmailVerifyService,
  sendingChangeEmailService,
  resetEmailWithTokenService,
};
