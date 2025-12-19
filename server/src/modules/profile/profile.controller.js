import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingEmail from "../../utils/sendingEmail.js";
import {
  deleteUserProfileService,
  getUserProfileServices,
  updateUserProfileService,
  verifyEmailSendService,
  uploadAvatarService,
  sendingChangeEmailService,
  resetEmailWithTokenService,
  newEmailVerifyService,
} from "./profile.service.js";

const getUserProfileController = asyncHandler(async (req, res) => {
  const id = req.user._id;
  if (!id) throw new ApiError(400, "User id is required");

  const user = await getUserProfileServices(id);

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Found the user information"));
});

const verifyEmailSendController = asyncHandler(async (req, res) => {
  const id = req.user._id;
  if (!id) throw new ApiError(400, "User id is required");

  await verifyEmailSendService(id);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Verification token is send to your email"));
});

const updateUserProfileController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const updatedInfo = req.body;

  await updateUserProfileService(userId, updatedInfo);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Profile updated successfully"));
});

const uploadAvatarController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const file = req.file;
  const result = await uploadAvatarService(userId, file);

  return res
    .status(200)
    .json(new ApiResponse(200, result, "User avatar uploaded successfully"));
});

const deleteUserController = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await deleteUserProfileService(userId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "User deleted successfully"));
});

const sendingChangeEmailController = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email is required");

  const result = await sendingChangeEmailService(email);

  // Only send email if a user exists and a token was generated
  if (result && result.token) {
    const options = {
      email,
      subject: "Password Reset",
      route: "change-email-verify",
      token: result.token,
      userId: result.userId,
    };
    await sendingEmail(options);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email is send to your account."));
});

const resetEmailWithTokenController = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newEmail } = req.body;

  if (!token || !newEmail) {
    throw new ApiError(400, "Invalid token");
  }

  const result = await resetEmailWithTokenService(token, newEmail);

  if (result && result.token) {
    const options = {
      email: newEmail,
      subject: "New email verification",
      route: "new-email-verify",
      token: result.token,
      userId: result.userId,
    };
    await sendingEmail(options);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, {}, "A verification email is send to your new email")
    );
});

const newEmailVerifyController = asyncHandler(async (req, res) => {
  const { token } = req.params;

  if (!token) {
    throw new ApiError(400, "Invalid token");
  }

  await newEmailVerifyService(token);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email is updated successfully"));
});

// -------------------------- Article ---------------------------------

const getMyArticlesController = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const articles = await Article.find({ "owner.userId": userId })
    .select("_id title abstract status version createdAt updatedAt")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, articles, "My articles fetched successfully"));
});

const getSingleArticleController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const article = await Article.findById(id)
    .select(
      "_id title abstract keywords authors manuscriptFile coverImage status version assignedEditor reviews issue publishedDate history createdAt updatedAt"
    )
    .populate("owner.userId", "name email username")
    .populate("authors.userId", "name email ORCID")
    .populate("assignedEditor", "name email username role")
    .populate("issue");

  if (!article) throw new ApiError(404, "Article not found");

  // Verify access: owner, editor, admin, or reviewer
  const isOwner = article.owner.userId._id.toString() === userId.toString();
  if (!isOwner) {
    throw new ApiError(403, "Not authorized to view this article");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, article, "Article details fetched successfully")
    );
});

const getEditorReviewsController = asyncHandler(async (req, res) => {
  const currentUser = req.user;
  // ------- Fetch Reviews Submitted by This reviewer ---------------
  const reviews = await Review.find({ reviewerId: currentUser._id })
    .populate({
      path: "articleId",
      select: "_id title status",
    })
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        reviews,
        "All reviews submitted by the editor fetched successfully"
      )
    );
});

export {
  getUserProfileController,
  verifyEmailSendController,
  updateUserProfileController,
  uploadAvatarController,
  deleteUserController,
  sendingChangeEmailController,
  resetEmailWithTokenController,
  newEmailVerifyController,
  getMyArticlesController,
  getSingleArticleController,
  getEditorReviewsController,
};
