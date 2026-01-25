import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { User } from "../../models/user.model.js";
import { Review } from "../../models/review.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

//Create a volume
const createIssueController = asyncHandler(async (req, res) => {
  const { volume, number, year, description } = req.body;

  if (!volume || !number || !year) {
    throw new ApiError(400, "Volume, issue number, and year are required");
  }

  const existingIssue = await Issue.findOne({ volume, number, year });

  if (existingIssue) {
    throw new ApiError(
      409,
      `Issue Volume ${volume}, Number ${number}, Year ${year} already exists`,
    );
  }

  const issue = await Issue.create({
    volume,
    number,
    year,
    description: description || "",
    articles: [],
  });

  return res
    .status(201)
    .json(new ApiResponse(201, issue, "Issue created successfully"));
});

// get all the issues
const getAllIssueIdsController = asyncHandler(async (req, res) => {
  const issues = await Issue.find()
    .select("_id volume number year")
    .sort({ year: -1, volume: -1, number: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, issues, "All issue IDs fetched successfully"));
});

// All the accepted article
const getAcceptedArticlesController = asyncHandler(async (req, res) => {
  const articles = await Article.find({
    status: "accepted",
  })
    .select(
      "title abstract authors version acceptedDate createdAt updatedAt status",
    )
    .sort({ updatedAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, articles, "Accepted articles fetched successfully"),
    );
});

// Get all the user (also allowed to editor)
const getAllUsersController = asyncHandler(async (_req, res) => {
  const users = await User.find()
    .select("name username role email profileImage")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, users, "All users fetched successfully"));
});

//  Publish Accepted Article to Issue
const publishArticleToIssueController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { issueId } = req.body;

  if (!issueId) {
    throw new ApiError(400, "issueId is required");
  }

  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  if (article.status === "published") {
    throw new ApiError(400, "Article is already published");
  }
  if (article.status !== "accepted") {
    throw new ApiError(400, "Only accepted articles can be published");
  }

  if (article.issue) {
    throw new ApiError(400, "Article is already published");
  }

  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  // Prevent Duplicate Linking
  const alreadyInIssue = issue.articles.some(
    (id) => id.toString() === article._id.toString(),
  );
  if (alreadyInIssue) {
    throw new ApiError(400, "Article already exists in this issue");
  }

  article.status = "published";
  article.issue = issue._id;
  article.publishedDate = new Date();

  article.history.push({
    action: "article_published",
    comment: `Published in Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
  });

  await article.save();

  // Attach Article to Issue
  issue.articles.push(article._id);

  if (!issue.publishedDate) {
    issue.publishedDate = new Date();
  }

  await issue.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        articleId: article._id,
        issueId: issue._id,
        status: article.status,
        publishedDate: article.publishedDate,
      },
      "Article published successfully",
    ),
  );
});

// Delete a user
const deleteUserController = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  try {
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      throw new ApiError(404, "User not found");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "User deleted successfully"));
  } catch (err) {
    throw new ApiError(500, "Server error while deleting account!");
  }
});

const getUsersWithPendingRoleRequestsController = asyncHandler(
  async (req, res) => {
    // Find users where roleRequest exists and status is "pending"
    const users = await User.find({
      "roleRequest.status": "pending",
    })
      .select("name username email role profileImage roleRequest")
      .lean();

    const result = users.map((user) => ({
      userId: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
      },
      requestedRole: user.roleRequest?.requestedRole,
      reason: user.roleRequest?.reason,
      createdAt: user.roleRequest?.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: result,
      count: result.length,
    });
  },
);

const handleRoleRequestController = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { action, reason } = req.body;

  if (!["approve", "reject"].includes(action)) {
    throw new ApiError(400, "Action must be 'approve' or 'reject'");
  }

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (!user.roleRequest) {
    throw new ApiError(404, "No role request found for this user");
  }

  if (user.roleRequest.status !== "pending") {
    throw new ApiError(400, "This role request has already been processed");
  }

  // If approve, update user role
  if (action === "approve") {
    user.role = user.roleRequest.requestedRole;
    user.roleRequest.status = "approved";
  } else {
    user.roleRequest.status = "rejected";
    user.roleRequest.rejectionReason = reason || "No reason provided";
  }

  // Update role request reviewed info
  user.roleRequest.reviewedAt = Date.now();
  user.roleRequest.reviewedBy = req.user._id;

  await user.save();

  res.status(200).json({
    success: true,
    message: `Role request ${action === "approve" ? "approved" : "rejected"} successfully`,
  });
});

const getRecommendedReviewersController = asyncHandler(async (req, res) => {
  const { articleId } = req.params;
  const { search = "" } = req.query;

  // ---------- Fetch Article ----------
  const article = await Article.findById(articleId).select("keywords owner");
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  const articleKeywords = article.keywords || [];
  const ownerId = article.owner?.userId?.toString();

  // ---------- Base Reviewer Filter ----------
  const baseFilter = {
    role: "reviewer",
    isActive: true,
    isBanned: false,
    _id: { $ne: ownerId },
  };

  // ---------- Search Filter ----------
  if (search) {
    baseFilter.$or = [
      { name: new RegExp(search, "i") },
      { username: new RegExp(search, "i") },
      { email: new RegExp(search, "i") },
    ];
  }

  // ---------- Fetch Reviewers ----------
  const users = await User.find(baseFilter)
    .select(
      "name username email expertise organization ORCID profileImage role",
    )
    .limit(50);

  // ---------- Keyword Matching Logic ----------
  const reviewersWithRecommendation = users.map((user) => {
    const expertise = user.expertise || [];

    const isRecommended = expertise.some((exp) =>
      articleKeywords.some((keyword) => new RegExp(keyword, "i").test(exp)),
    );

    return {
      ...user.toObject(),
      recommended: isRecommended,
    };
  });

  // ---------- Optional Sorting ----------
  reviewersWithRecommendation.sort((a, b) => {
    if (b.recommended === a.recommended) return 0;
    return b.recommended ? -1 : 1;
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        reviewersWithRecommendation,
        "Reviewers fetched successfully",
      ),
    );
});

// Assigning multiple reviewers to the article
const assignReviewersController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { reviewerIds } = req.body;
  const currentUser = req.user;

  // ------- Validate Input ---------------
  if (!Array.isArray(reviewerIds) || reviewerIds.length === 0) {
    throw new ApiError(400, "reviewerIds must be a non-empty array");
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // // ------- Prevent Self-Management ---------------
  if (article.owner.userId.toString() === currentUser._id.toString()) {
    throw new ApiError(403, "You cannot assign reviewers to your own article");
  }

  if (article.status !== "submitted") {
    throw new ApiError(
      403,
      `You cannot assign reviewers to article with ${article.status} status`,
    );
  }

  // ------- Fetch Valid Reviewers ---------------
  const reviewers = await User.find({
    _id: { $in: reviewerIds },
    role: "reviewer",
  });
  console.log(reviewers);

  if (reviewers.length !== reviewerIds.length) {
    throw new ApiError(400, "One or more reviewer IDs are invalid");
  }

  // ------- Prepare Append-Only Assignments ---------------
  const existingReviewerIds = new Set(
    article.assignedReviewers.map((r) => r.userId.toString()),
  );

  const newAssignments = [];

  for (const reviewer of reviewers) {
    if (existingReviewerIds.has(reviewer._id.toString())) {
      continue; // skip already assigned reviewers
    }

    newAssignments.push({
      userId: reviewer._id,
      assignedBy: currentUser._id,
      status: "pending",
    });
  }

  if (newAssignments.length === 0) {
    throw new ApiError(400, "These reviewers are already assigned");
  }

  // ------- Assign Reviewers (Append Only) ---------------
  article.assignedReviewers.push(...newAssignments);

  // ------- Update Article Status ---------------
  article.status = "under_review";

  // ------- Audit History ---------------
  article.history.push({
    action: "reviewers_assigned",
    comment: `Assigned ${newAssignments.length} reviewer(s)`,
    editorId: currentUser._id,
  });

  await article.save();

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Reviewers assigned successfully"));
});

// Remove a reviewer
const removeReviewerController = asyncHandler(async (req, res) => {
  const { id: articleId, reviewerId } = req.params;
  const currentUser = req.user;

  // ----------------- Role Authorization -----------------------------------
  if (!["editor", "admin"].includes(currentUser.role)) {
    throw new ApiError(403, "Only editors or admins can remove reviewers");
  }

  // -----------------  Fetch Article -----------------------------------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ----------------- Check Reviewer Assignment -----------------------------------
  const reviewerIndex = article.assignedReviewers.findIndex(
    (r) => r.userId.toString() === reviewerId,
  );

  if (reviewerIndex === -1) {
    throw new ApiError(404, "Reviewer is not assigned to this article");
  }

  const reviewerAssignment = article.assignedReviewers[reviewerIndex];

  // ----- Safety Check: Review Submitted? ------------------
  const existingReview = await Review.findOne({
    articleId,
    reviewerId,
  });

  if (existingReview) {
    throw new ApiError(
      400,
      "Reviewer has already submitted a review and cannot be removed",
    );
  }

  // ----------------- Remove Reviewer (Append-safe) -----------------
  article.assignedReviewers.splice(reviewerIndex, 1);

  // ----------------- Update Article Status (Optional) --------------------
  if (article.assignedReviewers.length === 0) {
    article.status = "submitted";
  }
  // ----------------- History Log -----------------------------------
  article.history.push({
    action: "reviewer_removed",
    comment: `Reviewer ${reviewerId} removed`,
    editorId: currentUser._id,
  });

  await article.save();

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Reviewer removed successfully"));
});

// Get a specific accepted article details
const getAcceptedArticlesDetailsController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await Article.findById(id)
    .populate("owner", "name email username role")
    .populate("issue", "volume number year");

  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  if (article.status !== "accepted") {
    throw new ApiError(400, "Article is not in accepted status");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        article,
        "Accepted article details fetched successfully",
      ),
    );
});

// Upload proof copy for accepted article
const uploadProofCopyController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    throw new ApiError(400, "Proof copy file is required");
  }

  const article = await Article.findById(id);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  if (article.status !== "accepted") {
    throw new ApiError(400, "Only accepted articles can have proof copy");
  }

  // Delete old proof copy if exists
  if (article.proofCopyFile) {
    const fileDeleting = await import("../../utils/fileDeleting.js");
    try {
      fileDeleting.default(article.proofCopyFile);
    } catch (err) {
      console.log("Error deleting old proof copy:", err);
    }
  }

  // Update article with new proof copy
  article.proofCopyFile = req.file.filename;
  article.history.push({
    action: "Proof copy uploaded",
    comment: `Proof copy file: ${req.file.filename}`,
    editorId: req.user?._id,
  });

  await article.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        article,
        "Proof copy uploaded successfully",
      ),
    );
});

export {
  getAcceptedArticlesController,
  getAcceptedArticlesDetailsController,
  uploadProofCopyController,
  getAllIssueIdsController,
  publishArticleToIssueController,
  createIssueController,
  getAllUsersController,
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
  deleteUserController,
  getRecommendedReviewersController,
  assignReviewersController,
  removeReviewerController,
};
