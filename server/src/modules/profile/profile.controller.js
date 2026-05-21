import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import mongoose from "mongoose";
import sendingEmail from "../../utils/sendingEmail.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import { uploadFileToCloudinary } from "../../Cloudinary/index.js";
import {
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
      new ApiResponse(
        200,
        {},
        "A verification email is send to your new email",
      ),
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
    return res.status(200).json(new ApiResponse(200, [], "No articles found"));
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
      "_id title abstract keywords authors manuscriptFile status version reviews issue publishedDate history editorCommentsToAuthor createdAt updatedAt owner",
    )
    .populate("owner.userId", "name email username")
    .populate("authors.userId", "name email ORCID")
    .populate({
      path: "reviews",
      select:
        "commentsToAuthor recommendation reviewFile isCompleted createdAt",
    })
    .populate("issue");

  if (!article) throw new ApiError(404, "Article not found");

  // Verify access: owner, editor, admin, or reviewer
  const ownerId =
    article.owner?.userId?._id?.toString() || article.owner?.userId?.toString();
  if (ownerId !== userId.toString()) {
    throw new ApiError(403, "Not authorized to view this article");
  }

  // Convert to object to modify response
  const articleData = article.toObject();

  // Only show reviews and editor comments to author when revision is required or later stages
  const visibleStatuses = [
    "revision_required",
    "revised",
    "accepted",
    "rejected",
    "published",
  ];
  if (!visibleStatuses.includes(articleData.status)) {
    articleData.reviews = [];
    articleData.editorCommentsToAuthor = [];
  } else {
    // Filter to only show completed reviews with comments to author
    // Sort by createdAt and add anonymous labels
    articleData.reviews = articleData.reviews
      .filter((review) => review.isCompleted && review.commentsToAuthor)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .map((review, index) => ({
        reviewerLabel: `Reviewer ${index + 1}`,
        commentsToAuthor: review.commentsToAuthor,
        recommendation: review.recommendation,
        reviewFile: review.reviewFile,
        createdAt: review.createdAt,
      }));

    // Sort editorCommentsToAuthor by date (oldest first for timeline)
    if (
      articleData.editorCommentsToAuthor &&
      articleData.editorCommentsToAuthor.length > 0
    ) {
      articleData.editorCommentsToAuthor =
        articleData.editorCommentsToAuthor.sort(
          (a, b) => new Date(a.date) - new Date(b.date),
        );
    }
  }

  // Reverse history to show most recent first
  if (articleData.history && articleData.history.length > 0) {
    articleData.history = articleData.history.reverse();
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, articleData, "Article details fetched successfully"),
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
      `Article cannot be updated in '${article.status}' status.`,
    );
  }

  // ---------- File cleanup helper ----------
  let uploadedManuscriptUrl = null;
  const rollbackNewFiles = async () => {
    if (uploadedManuscriptUrl) {
      await deleteFileIfExists(uploadedManuscriptUrl, "raw");
    }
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
        await rollbackNewFiles();
        throw new ApiError(400, "Invalid authors format (must be JSON array).");
      }
      article.authors = parsedAuthors;
    }

    // ---------- Replace manuscript if uploaded ----------
    if (req.file) {
      const oldManuscript = article.manuscriptFile;
      const uploadResult = await uploadFileToCloudinary(
        req.file,
        "JMS/articles/manuscripts",
        "raw",
      );

      uploadedManuscriptUrl = uploadResult.url;
      article.manuscriptFile = uploadResult.url;

      // Increment version on manuscript update
      article.version += 1;

      // Try to save, rollback on failure
      try {
        await article.save();
        await deleteFileIfExists(oldManuscript);
      } catch (err) {
        await rollbackNewFiles();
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
    await rollbackNewFiles();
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
    await deleteFileIfExists(article.manuscriptFile);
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
        "All reviews submitted by the editor fetched successfully",
      ),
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
      "You already have a pending role request. Please wait for admin review.",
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

// ==================== PUBLIC CONTROLLERS (No Auth Required) ====================

/**
 * Get admin and editors information (public endpoint)
 * Only returns: name, organization, profileImage
 * Security: Excludes sensitive data like email, password, tokens, etc.
 */
const getPublicStaffInfoController = asyncHandler(async (req, res) => {
  try {
    // Fetch admin and editors with specific fields only
    const staff = await User.find(
      { role: { $in: ["admin", "editor"] }, isActive: true, isBanned: false },
      {
        name: 1,
        organization: 1,
        profileImage: 1,
        role: 1,
      }
    ).lean();

    if (!staff || staff.length === 0) {
      return res
        .status(200)
        .json(
          new ApiResponse(200, { admin: null, editors: [] }, "No staff found")
        );
    }

    // Separate admin and editors
    const admin = staff.find((s) => s.role === "admin") || null;
    const editors = staff.filter((s) => s.role === "editor");

    return res
      .status(200)
      .json(
        new ApiResponse(200, { admin, editors }, "Staff information retrieved")
      );
  } catch (error) {
    throw new ApiError(
      500,
      `Error fetching staff information: ${error.message}`
    );
  }
});

/**
 * Get journal statistics (public endpoint)
 * Returns: publishedArticles, totalVolumes, totalReviewers, totalUsers
 * Security: Only returns aggregate counts, no sensitive user/article data
 */
const getPublicStatisticsController = asyncHandler(async (req, res) => {
  try {
    const { Article: ArticleModel } = await import("../../models/article.model.js");
    const { Issue: IssueModel } = await import("../../models/issue.model.js");

    // Count published articles
    const publishedArticles = await ArticleModel.countDocuments({
      status: "published",
    });

    // Count total volumes (distinct volumes from published issues)
    const volumeStats = await IssueModel.aggregate([
      {
        $group: {
          _id: "$volume",
          count: { $sum: 1 },
        },
      },
      {
        $count: "totalVolumes",
      },
    ]);
    const totalVolumes = volumeStats[0]?.totalVolumes || 0;

    // Count total users with reviewer role
    const totalReviewers = await User.countDocuments({
      role: "reviewer",
      isActive: true,
      isBanned: false,
    });

    // Count total active, non-banned users
    const totalUsers = await User.countDocuments({
      isActive: true,
      isBanned: false,
    });

    const statistics = {
      publishedArticles,
      totalVolumes,
      totalReviewers,
      totalUsers,
    };

    return res
      .status(200)
      .json(new ApiResponse(200, statistics, "Statistics retrieved"));
  } catch (error) {
    throw new ApiError(
      500,
      `Error fetching statistics: ${error.message}`
    );
  }
});

export {
  getUserProfileController,
  verifyEmailSendController,
  updateUserProfileController,
  uploadAvatarController,
  sendingChangeEmailController,
  resetEmailWithTokenController,
  newEmailVerifyController,
  getMyArticlesController,
  getSingleArticleController,
  updateArticleController,
  deleteArticleController,
  getEditorReviewsController,
  requestRoleController,
  getPublicStaffInfoController,
  getPublicStatisticsController,
};
