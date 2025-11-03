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

export { getUserProfileServices, verifyEmailSendService, verifyAccountService };
