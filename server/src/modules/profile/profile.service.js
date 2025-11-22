import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import sendingEmail from "../../utils/sendingEmail.js";
import crypto from "crypto";
import fs from "fs";
import path from "path";

const getUserProfileServices = async (id) => {
  try {
    const projection =
      "-password -refreshToken -resetPasswordToken -resetPasswordExpires -verificationToken";
    const foundUser = await User.findById(id).select(projection).lean();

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

    user.emailVerificationToken = token;
    user.emailVerificationTokenExpires = expires;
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

const verifyAccountService = async (id, token) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(400, "Invalid verification request");

  if (user.emailVerified)
    throw new ApiError(400, "Account is already verified");

  if (
    token !== user.emailVerificationToken ||
    Date.now() > user.emailVerificationTokenExpires
  ) {
    throw new ApiError(400, "Invalid or expired verification token");
  }

  try {
    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationTokenExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return;
  } catch (err) {
    throw new ApiError(500, "Server error during account verification");
  }
};

const updateUserProfileService = async (userId, updatedInfo) => {
  const { name, username, bio, organization, ORCID, expertise, socialLinks } =
    updatedInfo;

  const existingUser = await User.findOne(userId);
  if (existingUser.username === username) {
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

  // Normalize stored path (relative to project root) to avoid absolute Windows paths leakage
  const relativePath = path
    .relative(process.cwd(), file.path)
    .replace(/\\/g, "/");

  if (user.profileImage && user.profileImage !== relativePath) {
    const oldAbsPath = path.join(process.cwd(), user.profileImage);
    if (fs.existsSync(oldAbsPath)) {
      try {
        fs.unlinkSync(oldAbsPath);
      } catch (e) {}
    }
  }

  try {
    user.profileImage = relativePath;
    await user.save({ validateBeforeSave: false });
    return;
  } catch (err) {
    throw new ApiError(500, "Server error during uploading avatar");
  }
};

const deleteUserProfileService = async (userId) => {
  try {
    const deletedUser = await User.findByIdAndDelete(userId);
    return true;
  } catch (err) {
    throw new ApiError(500, "Server error while deleting account!");
  }
};

export {
  getUserProfileServices,
  verifyEmailSendService,
  verifyAccountService,
  updateUserProfileService,
  uploadAvatarService,
  deleteUserProfileService,
};
