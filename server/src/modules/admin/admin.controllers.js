import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { User } from "../../models/user.model.js";
import { Review } from "../../models/review.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";

// ==================== CLOUDINARY IMPORTS ====================
import { uploadFileToCloudinary } from "../../Cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";

// ==================== FILE STORAGE MIGRATION ====================
// IMPORTANT: This module has been migrated from local disk storage to Cloudinary
//
// AFFECTED FUNCTIONS:
// 1. uploadProofCopyController - Proof copy PDF uploads
//
// OLD BEHAVIOR (Commented Out):
// - Proof copies stored in: /server/uploads/article/
// - Files stored with filename: req.file.filename
// - Deletion used: fs.unlinkSync()
//
// NEW BEHAVIOR (Currently Active):
// - Proof copies stored on Cloudinary: https://res.cloudinary.com/cloud_name/.../
// - Files stored as Cloudinary URLs (secure_url)
// - Deletion uses Cloudinary API via deleteFromCloudinary()
// - Folder structure: /JMS/articles/proofCopies
//
// ACCESSING PROOF COPIES:
// - Stored in Article.proofCopyFile field as Cloudinary URL
// - API responses include the Cloudinary URL
// - Frontend should use Cloudinary URLs directly
// ============================================================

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
    .select("_id volume number year publishedDate description articles")
    .populate({
      path: "articles",
      match: { status: "published" },
      select: "title abstract authors publishedDate status",
      populate: {
        path: "authors.userId",
        select: "name",
      },
    })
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

// Get all the user (also allowed to editor) with pagination/search
const getAllUsersController = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search = "" } = req.query;
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const query = {};
  if (search) {
    const regex = new RegExp(search, "i");
    query.$or = [
      { name: regex },
      { username: regex },
      { email: regex },
      { role: regex },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select("name username role email profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
      "All users fetched successfully",
    ),
  );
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
    const user = await User.findById(userId).select("role");
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.role === "admin") {
      throw new ApiError(403, "Admin users cannot be deleted");
    }

    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      throw new ApiError(404, "User not found");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, {}, "User deleted successfully"));
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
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
    message: `Role request ${
      action === "approve" ? "approved" : "rejected"
    } successfully`,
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
      { expertise: new RegExp(search, "i") },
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

//  Assign multiple reviewers to an article with invitation & review deadlines
const assignReviewersController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { reviewers } = req.body;
  const currentUser = req.user;

  // ------- Validate Input ---------------
  if (!Array.isArray(reviewers) || reviewers.length === 0) {
    throw new ApiError(400, "reviewers must be a non-empty array");
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId).populate("owner.userId");
  if (!article) throw new ApiError(404, "Article not found");

  // ------- Prevent Self-Assignment ---------------
  if (article.owner.userId._id.toString() === currentUser._id.toString()) {
    throw new ApiError(403, "You cannot assign reviewers to your own article");
  }

  if (article.status !== "submitted") {
    throw new ApiError(
      403,
      `You cannot assign reviewers to article with status: ${article.status}`,
    );
  }

  // ------- Prepare Assignments ---------------
  const newAssignments = [];
  const now = new Date();

  for (const r of reviewers) {
    const reviewer = await User.findOne({
      _id: r.reviewerId,
      role: "reviewer",
      isActive: true,
      isBanned: false,
    });

    if (!reviewer) {
      throw new ApiError(400, `Reviewer ID ${r.reviewerId} is invalid`);
    }

    const alreadyAssigned = article.assignedReviewers.some(
      (ar) => ar.userId.toString() === r.reviewerId,
    );
    if (alreadyAssigned) continue;

    // ------- Validate Deadlines ---------------
    const invitationDeadline = new Date(r.invitationDeadline);
    const reviewDeadline = new Date(r.reviewDeadline);

    if (
      isNaN(invitationDeadline.getTime()) ||
      isNaN(reviewDeadline.getTime())
    ) {
      throw new ApiError(400, "Invalid date format for deadlines");
    }

    if (invitationDeadline < now) {
      throw new ApiError(
        400,
        `Invitation deadline cannot be in the past for reviewer ${reviewer.name}`,
      );
    }

    if (reviewDeadline <= invitationDeadline) {
      throw new ApiError(
        400,
        `Review deadline must be after invitation deadline for reviewer ${reviewer.name}`,
      );
    }

    const assignment = {
      userId: reviewer._id,
      assignedBy: currentUser._id,
      status: "pending",
      invitationDeadline,
      reviewDeadline,
      invitationResponse: null,
    };

    newAssignments.push(assignment);

    // ------- Send Email Invitation ---------------
    const reviewLink = `${process.env.FRONTEND_URL}/dashboard/review-articles`;
    const emailSubject = `Invitation to Review Article: ${article.title}`;
    const emailAbstract = article.abstract || "No abstract provided";

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
        <h3>Dear ${reviewer.name},</h3>
        <p>You have been invited to review the article titled "<strong>${
          article.title
        }</strong>".</p>
        <p><strong>Abstract:</strong> ${emailAbstract}</p>
        <p>Please log in to your <strong>review dashboard</strong> and either accept or reject this review request.</p>
        <ul>
          <li><strong>Invitation Deadline:</strong> ${invitationDeadline.toLocaleDateString()}</li>
          <li><strong>Review Deadline:</strong> ${reviewDeadline.toLocaleDateString()}</li>
        </ul>
        <p style="text-align:center; margin-top: 20px;">
          <a href="${reviewLink}" 
             style="
               display:inline-block;
               background:#4f46e5;
               color:#fff;
               text-decoration:none;
               padding:12px 24px;
               border-radius:6px;
               font-weight:bold;
             ">
            Go to Review Dashboard
          </a>
        </p>
        <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
          If you did not expect this invitation, you can safely ignore this email.
        </p>
      </div>
    `;

    sendingGeneralEmail({
      email: reviewer.email,
      subject: emailSubject,
      htmlContent,
    }).catch((err) =>
      console.error(`Failed to send email to ${reviewer.email}:`, err.message),
    );
  }

  if (newAssignments.length === 0) {
    throw new ApiError(400, "These reviewers are already assigned");
  }

  // ------- Append Assignments & Update Status ---------------
  article.assignedReviewers.push(...newAssignments);
  article.status = "under_review";

  // ------- Audit History ---------------
  article.history.push({
    action: "reviewers_assigned",
    comment: `Assigned ${newAssignments.length} reviewer(s) with deadlines`,
    editorId: currentUser._id,
  });

  await article.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        article,
        "Reviewers assigned and emails sent successfully",
      ),
    );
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
    .populate({ path: "owner.userId", select: "name email username role" })
    .populate({ path: "acceptedBy", select: "name email" })
    .populate({ path: "assignedReviewers.userId", select: "name email" })
    .populate({ path: "issue", select: "volume number year" });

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

  try {
    // ==================== NEW CLOUDINARY UPLOAD ====================
    // Delete old proof copy if exists
    if (article.proofCopyFile) {
        await deleteFileIfExists(article.proofCopyFile, "raw");
    }

    // Upload new proof copy
    const uploadResult = await uploadFileToCloudinary(
      req.file,
      "JMS/articles/proofCopies",
      "raw"
    );

    // Update article with new proof copy
    article.proofCopyFile = uploadResult.url;
    article.history.push({
      action: "Proof copy uploaded",
      comment: `Proof copy file uploaded by editor`,
      editorId: req.user?._id,
    });

    await article.save();

    return res
      .status(200)
      .json(new ApiResponse(200, article, "Proof copy uploaded successfully"));
  } catch (error) {
    throw new ApiError(500, "Error uploading proof copy: " + error.message);
  }
});

// Reject an article with email to author
const rejectArticleController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Rejection message is required");
  }

  const article = await Article.findById(id).populate(
    "owner.userId",
    "name email",
  );

  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  if (article.status === "rejected") {
    throw new ApiError(400, "Article is already rejected");
  }

  if (article.status === "published") {
    throw new ApiError(400, "Cannot reject a published article");
  }

  // Update article status to rejected
  article.status = "rejected";
  article.history.push({
    action: "rejected",
    date: new Date(),
    comment: message.trim(),
    editorId: req.user._id,
  });

  await article.save();

  // Send rejection email to author - get email from populated owner or from authors array
  const ownerUser = article.owner?.userId;
  console.log(ownerUser);
  const authorEmail = ownerUser?.email;
  const authorName = ownerUser?.name || "Author";
  console.log("Author email:", authorEmail, "Author name:", authorName);

  if (authorEmail) {
    const emailSubject = `Your Article "${article.title}" Has Been Rejected`;
    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Article Rejection Notice</h2>
        <p>Dear ${authorName},</p>
        <p>We regret to inform you that your article titled <strong>"${
          article.title
        }"</strong> has been rejected after careful review.</p>
        <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #991b1b;">Editor's Comments:</h4>
          <p style="margin: 0; color: #7f1d1d;">${message.trim()}</p>
        </div>
        <p>We encourage you to consider the feedback provided and you are welcome to submit a revised manuscript or a new submission in the future.</p>
        <p>Thank you for considering our journal for your research.</p>
        <p>Best regards,<br/>Editorial Team</p>
      </div>
    `;

    try {
      await sendingGeneralEmail({
        email: authorEmail,
        subject: emailSubject,
        htmlContent: emailBody,
      });
    } catch (emailError) {
      console.error("Failed to send rejection email:", emailError);
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Article rejected successfully"));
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
  rejectArticleController,
};
