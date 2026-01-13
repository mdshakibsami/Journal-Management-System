import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import mongoose from "mongoose";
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
  console.log(email);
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
    .sort({ createdAt: -1 })
    .lean();

  if (!articles) {
    return res
      .status(200)
      .json(new ApiResponse(200, [], "No articles found"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, articles, "My articles fetched successfully"));
});

const getSingleArticleController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const article = await Article.findById(id)
    .select(
      "_id title abstract keywords authors manuscriptFile status version reviews issue publishedDate history createdAt updatedAt owner"
    )
    .populate("owner.userId", "name email username")
    .populate("authors.userId", "name email ORCID")
    .populate({
      path: "reviews",
      select:
        "reviewerId commentsToAuthor recommendation reviewFile isCompleted",
      populate: { path: "reviewerId", select: "name email" },
    })
    .populate("issue");

  if (!article) throw new ApiError(404, "Article not found");

  // Verify access: owner, editor, admin, or reviewer
  const ownerId = article.owner?.userId?._id?.toString() || article.owner?.userId?.toString();
  if (ownerId !== userId.toString()) {
    throw new ApiError(403, "Not authorized to view this article");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, article, "Article details fetched successfully")
    );
});

const updateArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const userId = req.user._id;
  const { title, abstract, keywords, authors } = req.body;

  // ---------- Validate article ID ----------
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID.");
  }

  // ---------- Fetch article ----------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found.");
  }

  // ---------- Ownership check ----------
  if (article.owner.userId.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not allowed to update this article.");
  }

  // ---------- Status check ----------
  const ALLOWED_STATUSES = ["submitted", "revision_required"];
  if (!ALLOWED_STATUSES.includes(article.status)) {
    throw new ApiError(
      400,
      `Article cannot be updated in '${article.status}' status.`
    );
  }

  // ---------- File cleanup helper ----------
  const rollbackNewFiles = () => {
    if (req.file) deleteFileIfExists(req.file.path);
  };

  try {
    // ---------- Update fields safely ----------
    if (title) article.title = title;
    if (abstract) article.abstract = abstract;

    if (keywords) {
      article.keywords = keywords.split(",").map((k) => k.trim());
    }

    if (authors) {
      let parsedAuthors;
      try {
        parsedAuthors = JSON.parse(authors);
      } catch (err) {
        rollbackNewFiles();
        throw new ApiError(400, "Invalid authors format (must be JSON array).");
      }
      article.authors = parsedAuthors;
    }

    // ---------- Replace manuscript if uploaded ----------
    if (req.file) {
      const oldManuscript = article.manuscriptFile;
      article.manuscriptFile = req.file.path;

      // Increment version on manuscript update
      article.version += 1;

      // Try to save, rollback on failure
      try {
        await article.save();
        deleteFileIfExists(oldManuscript);
      } catch (err) {
        rollbackNewFiles();
        throw err;
      }
    } else {
      // Save without manuscript update
      await article.save();
    }

    return res
      .status(200)
      .json(new ApiResponse(200, article, "Article updated successfully"));
  } catch (error) {
    rollbackNewFiles();
    throw error;
  }
});

const deleteArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const userId = req.user._id;

  // ---------- Validate article ID ----------
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID.");
  }

  // ---------- Fetch article ----------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found.");
  }

  // ---------- Ownership check ----------
  if (article.owner.userId.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not allowed to delete this article.");
  }

  // ---------- Delete manuscript file ----------
  if (article.manuscriptFile) {
    deleteFileIfExists(article.manuscriptFile);
  }

  // ---------- Delete article ----------
  await Article.findByIdAndDelete(articleId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Article deleted successfully"));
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

// ------------------------------- Role -------------------------------
const requestRoleController = asyncHandler(async (req, res) => {
  const { requestedRole, reason } = req.body;
  const validRoles = ["reviewer", "editor"];

  if (!validRoles.includes(requestedRole)) {
    throw new ApiError(400, "Invalid role requested");
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.role === "admin")
    throw new ApiError(400, "Admin can't request a role request");
  if (user.role === requestedRole) {
    throw new ApiError(400, `You already have the '${requestedRole}' role`);
  }

  // Check if there is already a pending request
  if (user.roleRequest && user.roleRequest.status === "pending") {
    throw new ApiError(
      400,
      "You already have a pending role request. Please wait for admin review."
    );
  }

  // Replace existing role request with new one (latest request)
  user.roleRequest = {
    requestedRole,
    reason,
    status: "pending",
    requestedAt: Date.now(),
  };
  await user.save();

  res.status(200).json({ message: "Role request submitted successfully" });
});

const getUsersWithPendingRoleRequestsController = asyncHandler(
  async (req, res) => {
    // Find users where roleRequest exists and status is "pending"
    const users = await User.find({
      "roleRequest.status": "pending",
    })
      .select("name username email role roleRequest")
      .lean();

    const result = users.map((user) => ({
      _id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      roleRequest: user.roleRequest,
    }));

    res.status(200).json({
      count: result.length,
      users: result,
    });
  }
);

const handleRoleRequestController = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { action } = req.body;

  if (!["approved", "rejected"].includes(action)) {
    throw new ApiError(400, "Action must be 'approved' or 'rejected'");
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (!user.roleRequest) {
    throw new ApiError(404, "No role request found for this user");
  }

  if (user.roleRequest.status !== "pending") {
    throw new ApiError(400, "This role request has already been processed");
  }

  // If approved, update user role
  if (action === "approved") {
    user.role = user.roleRequest.requestedRole;
  }

  // Update role request status and reviewed info
  user.roleRequest.status = action;
  user.roleRequest.reviewedAt = Date.now();
  user.roleRequest.reviewedBy = req.user._id;

  await user.save();

  res.status(200).json({
    message: `Role request ${action} successfully`,
  });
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
  updateArticleController,
  deleteArticleController,
  getEditorReviewsController,
  requestRoleController,
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
};
