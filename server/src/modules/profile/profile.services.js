import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import crypto from "crypto";
import { hashToken } from "../../utils/tokenHash.js";
import { uploadFileToCloudinary } from "../../cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";

const getUserProfileServices = async (id) => {
  try {
    const projection = [
      "-password",
      "-refreshToken",
      "-resetPasswordToken",
      "-resetPasswordExpires",
      "-verificationToken",
      "-verificationTokenExpires",
      "-emailChangeToken",
      "-emailChangeTokenExpires",
      "-newEmailChangeToken",
      "-newEmailChangeTokenExpires",
    ].join(" ");
    const foundUser = await User.findById(id).select(projection).lean();

    if (!foundUser) throw new ApiError(404, "User not found");

    return foundUser;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(500, "Server Error");
  }
};

const updateUserProfileService = async (userId, updatedInfo) => {
  const { name, username, bio, organization, ORCID, expertise, socialLinks } =
    updatedInfo;

  const existingUser = await User.findById(userId);
  if (!existingUser) throw new ApiError(404, "User not found");

  const normalizedUsername = username ? username.trim() : undefined;

  if (normalizedUsername && normalizedUsername !== existingUser.username) {
    const existingUserWithUsername = await User.findOne({
      username: normalizedUsername,
    });
    if (existingUserWithUsername) {
      throw new ApiError(409, "User with this username already exists");
    }
  }

  // Update object
  const updateData = {};

  if (name) updateData.name = name.trim();
  if (normalizedUsername) updateData.username = normalizedUsername;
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
  ).select("verificationToken");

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
    if (user.profileImage) {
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
    if (err instanceof ApiError) throw err;
    throw new ApiError(500, "Server error during uploading avatar");
  }
};


const sendingChangeEmailService = async (userId, email) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: user._id },
  });
  if (existingUser) {
    throw new ApiError(409, "Email address is already in use");
  }

  // create raw token and hashed version to store
  const token = crypto.randomBytes(32).toString("hex");

  const expireMinutes =
    Number(process.env.RESET_PASSWORD_TOKEN_EXPIRE_MINUTES) || 15;
  const expires = new Date(Date.now() + expireMinutes * 60 * 1000);

  user.emailChangeToken = hashToken(token);
  user.emailChangeTokenExpires = expires;
  await user.save({ validateBeforeSave: false });

  return { token, expires, userId: user._id };
};

const resetEmailWithTokenService = async (token, newEmail) => {
  const user = await User.findOne({
    $and: [
      { emailChangeToken: hashToken(token) },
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

  user.newEmailChangeToken = hashToken(newToken);
  user.newEmailChangeTokenExpires = expires;
  user.pendingEmail = newEmail;
  await user.save({ validateBeforeSave: false });

  return { token: newToken, expires, userId: user._id };
};

const newEmailVerifyService = async (token) => {
  const user = await User.findOne({
    $and: [
      { newEmailChangeToken: hashToken(token) },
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
  updateUserProfileService,
  uploadAvatarService,
  newEmailVerifyService,
  sendingChangeEmailService,
  resetEmailWithTokenService,
};
