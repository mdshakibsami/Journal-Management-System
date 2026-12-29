import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import { reviewerInvitationEmail } from "../../utils/emailTemplates/index.js";
import { logger } from "../../utils/logger.js";
import { ROLES, STAFF_ROLES } from "../../constants/roles.js";
import {
  ALLOWED_REVIEWER_ASSIGNMENT_STATUSES,
  ARTICLE_STATUS,
  canTransition,
  isArticleStatus,
} from "../../constants/articleStatus.js";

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
    role: ROLES.REVIEWER,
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

  if (!isArticleStatus(article.status, ALLOWED_REVIEWER_ASSIGNMENT_STATUSES)) {
    throw new ApiError(
      403,
      `You cannot assign reviewers to article with status: ${article.status}`,
    );
  }

  // ------- Prepare Assignments ---------------
  const newAssignments = [];
  const isRevised = article.status === ARTICLE_STATUS.REVISED;
  let updatedAssignments = 0;
  const now = new Date();

  for (const r of reviewers) {
    const reviewer = await User.findOne({
      _id: r.reviewerId,
      role: ROLES.REVIEWER,
      isActive: true,
      isBanned: false,
    });

    if (!reviewer) {
      throw new ApiError(400, `Reviewer ID ${r.reviewerId} is invalid`);
    }

    const existingIndex = article.assignedReviewers.findIndex(
      (ar) => ar.userId.toString() === r.reviewerId,
    );
    if (existingIndex !== -1 && !isRevised) continue;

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

    if (existingIndex !== -1) {
      const existing = article.assignedReviewers[existingIndex];
      existing.assignedBy = currentUser._id;
      existing.assignedAt = now;
      existing.status = "pending";
      existing.invitationResponse = null;
      existing.respondedAt = null;
      existing.invitationDeadline = invitationDeadline;
      existing.reviewDeadline = reviewDeadline;
      updatedAssignments += 1;
    } else {
      newAssignments.push(assignment);
    }

    // ------- Send Email Invitation ---------------
    const reviewLink = `${process.env.FRONTEND_URL}/dashboard/review-articles`;
    const emailSubject = `Invitation to Review Article: ${article.title}`;
    const emailAbstract = article.abstract || "No abstract provided";

    const htmlContent = reviewerInvitationEmail({
      reviewerName: reviewer.name,
      articleTitle: article.title,
      abstract: emailAbstract,
      invitationDeadline,
      reviewDeadline,
      reviewLink,
    });

    sendingGeneralEmail({
      email: reviewer.email,
      subject: emailSubject,
      htmlContent,
    }).catch((err) => {
      logger.error({ err }, "Failed to send reviewer invitation email");
    });
  }

  const assignedCount = newAssignments.length + updatedAssignments;
  if (assignedCount === 0) {
    throw new ApiError(400, "These reviewers are already assigned");
  }

  // ------- Append Assignments & Update Status ---------------
  article.assignedReviewers.push(...newAssignments);
  article.status = ARTICLE_STATUS.UNDER_REVIEW;

  // ------- Audit History ---------------
  article.history.push({
    action: "reviewers_assigned",
    comment: `Assigned ${assignedCount} reviewer(s) with deadlines`,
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

const removeReviewerController = asyncHandler(async (req, res) => {
  const { id: articleId, reviewerId } = req.params;
  const currentUser = req.user;

  // ----------------- Role Authorization -----------------------------------
  if (!STAFF_ROLES.includes(currentUser.role)) {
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
    version: article.version,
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
    article.status = ARTICLE_STATUS.SUBMITTED;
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

export {
  getRecommendedReviewersController,
  assignReviewersController,
  removeReviewerController,
};
