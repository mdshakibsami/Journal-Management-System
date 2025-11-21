import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import sendingEmail from "../../utils/sendingEmail.js";
import crypto from "crypto";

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
    console.log(token, "send ");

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

const deleteUserProfileService = async (userId) => {
  const deletedUser = await User.findByIdAndDelete(userId);
  return true;
};

export {
  getUserProfileServices,
  verifyEmailSendService,
  verifyAccountService,
  updateUserProfileService,
  deleteUserProfileService,
};
