import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import { reviewNotificationEmail } from "../../utils/emailTemplates/index.js";

const submitReviewController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;
  const { commentsToEditor, commentsToAuthor, recommendation, reviewFile } =
    req.body;

  // ------- Role Authorization ---------------
  if (currentUser.role !== "reviewer") {
    throw new ApiError(403, "Only assigned reviewers can submit reviews");
  }

  // ------- Validate Input ---------------
  const validRecommendations = [
    "accept",
    "minor_revision",
    "major_revision",
    "reject",
  ];

  if (!recommendation || !validRecommendations.includes(recommendation)) {
    throw new ApiError(
      400,
      `Recommendation must be one of: ${validRecommendations.join(", ")}`,
    );
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ------- Check Reviewer Assignment ---------------
  const reviewerAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString(),
  );

  if (!reviewerAssignment) {
    throw new ApiError(403, "You are not assigned to review this article");
  }

  // ------- Ensure Invitation Is Accepted ---------------
  if (reviewerAssignment.invitationResponse !== "accepted") {
    throw new ApiError(
      403,
      "You must accept the review invitation before submitting a review",
    );
  }

  // ------- Check Review Deadline ---------------
  const now = new Date();
  if (
    reviewerAssignment.reviewDeadline &&
    now > reviewerAssignment.reviewDeadline
  ) {
    throw new ApiError(403, "Review submission deadline has passed");
  }

  // ------- Prevent Duplicate Submission ---------------
  const existingReview = await Review.findOne({
    articleId,
    reviewerId: currentUser._id,
    version: article.version,
  });

  if (existingReview) {
    throw new ApiError(
      400,
      "You have already submitted a review for this article",
    );
  }

  // ------- Create Review Document ---------------
  const review = await Review.create({
    articleId,
    reviewerId: currentUser._id,
    version: article.version,
    commentsToEditor,
    commentsToAuthor,
    recommendation,
    reviewFile,
    isCompleted: true,
  });

  // ------- Update Assigned Reviewers Status ---------------
  reviewerAssignment.status = "completed";

  // ------- History Log ---------------
  article.history.push({
    action: "review_submitted",
    comment: `Review submitted by ${currentUser.name}`,
    editorId: null, // optional
  });

  await article.save();

  // ------- Send Email to Editor ---------------
  const editorAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString(),
  );
  const editorId = editorAssignment?.assignedBy;

  if (editorId) {
    const editor = await User.findById(editorId);
    if (editor && editor.email) {
      const recommendationText = review.recommendation
        .replace(/_/g, " ")
        .toUpperCase();

      const emailSubject = `Review Submitted: ${article.title}`;
      const htmlContent = reviewNotificationEmail({
        editorName: editor.name,
        reviewerName: currentUser.name,
        articleTitle: article.title,
        recommendationText,
        commentsToAuthor: review.commentsToAuthor,
        commentsToEditor: review.commentsToEditor,
      });

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch(() => {});
    }
  }

  return res
    .status(201)
    .json(new ApiResponse(201, review, "Review submitted successfully"));
});

const editReviewController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;
  const { commentsToEditor, commentsToAuthor, recommendation, reviewFile } =
    req.body;

  // ------- Role Authorization ---------------
  if (currentUser.role !== "reviewer") {
    throw new ApiError(403, "Only reviewers can edit their reviews");
  }

  // ------- Validate Input ---------------
  const validRecommendations = [
    "accept",
    "minor_revision",
    "major_revision",
    "reject",
  ];
  if (!recommendation || !validRecommendations.includes(recommendation)) {
    throw new ApiError(
      400,
      `Recommendation must be one of: ${validRecommendations.join(", ")}`,
    );
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) throw new ApiError(404, "Article not found");

  // ------- Check Reviewer Assignment ---------------
  const reviewerAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString(),
  );

  if (!reviewerAssignment) {
    throw new ApiError(403, "You are not assigned to review this article");
  }

  // ------- Ensure Invitation Is Accepted ---------------
  if (reviewerAssignment.invitationResponse !== "accepted") {
    throw new ApiError(
      403,
      "You must accept the review invitation before editing a review",
    );
  }

  // ------- Fetch Existing Review ---------------
  const review = await Review.findOne({
    articleId,
    reviewerId: currentUser._id,
    version: article.version,
  });

  if (!review) {
    throw new ApiError(
      404,
      "No existing review found. Submit a new review instead.",
    );
  }

  // ------- Update Review ---------------
  review.commentsToEditor = commentsToEditor;
  review.commentsToAuthor = commentsToAuthor;
  review.recommendation = recommendation;
  review.reviewFile = reviewFile;
  review.isCompleted = true;
  await review.save();

  // ------- History Log ---------------
  article.history.push({
    action: "review_edited",
    comment: `Review edited by ${currentUser.name}`,
    editorId: null,
  });

  await article.save();

  // ------- Send Email to Editor ---------------
  const editorAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString(),
  );
  const editorId = editorAssignment?.assignedBy;

  if (editorId) {
    const editor = await User.findById(editorId);
    if (editor && editor.email) {
      const recommendationText = review.recommendation
        .replace(/_/g, " ")
        .toUpperCase();

      const emailSubject = `Review Updated: ${article.title}`;
      const htmlContent = reviewNotificationEmail({
        editorName: editor.name,
        reviewerName: currentUser.name,
        articleTitle: article.title,
        recommendationText,
        commentsToAuthor: review.commentsToAuthor,
        commentsToEditor: review.commentsToEditor,
        isUpdate: true,
      });

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch(() => {});
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, review, "Review updated successfully"));
});

const getArticleReviewersController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;

  const article = await Article.findById(articleId).populate({
    path: "assignedReviewers.userId",
    select: "_id name email",
  });

  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  const reviews = await Review.find({
    articleId,
    version: article.version,
  });

  const reviewerData = article.assignedReviewers.map((r) => {
    const review = reviews.find(
      (rev) => rev.reviewerId.toString() === r.userId._id.toString(),
    );

    return {
      reviewer: {
        _id: r.userId._id,
        name: r.userId.name,
        email: r.userId.email,
      },
      assignedBy: r.assignedBy,
      status: r.status,
      review: review || null,
    };
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        reviewerData,
        "Reviewers and their reviews fetched successfully",
      ),
    );
});

export {
  submitReviewController,
  editReviewController,
  getArticleReviewersController,
};
