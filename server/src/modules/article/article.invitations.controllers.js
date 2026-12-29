import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { Review } from "../../models/review.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import { reviewInvitationResponseEmail } from "../../utils/emailTemplates/index.js";

const respondToReviewInvitationController = asyncHandler(async (req, res) => {
  const { articleId } = req.params;
  const response = (req.body?.response || "").toLowerCase();
  const currentUser = req.user;

  // ------- Role Authorization ---------------
  if (currentUser.role !== "reviewer") {
    throw new ApiError(403, "Only reviewers can respond to invitations");
  }

  // ------- Validate Input ---------------
  const allowedResponses = ["accepted", "rejected"];
  if (!response || !allowedResponses.includes(response)) {
    throw new ApiError(
      400,
      `Response must be one of: ${allowedResponses.join(", ")}`,
    );
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ------- Find Reviewer Assignment ---------------
  const reviewerAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString(),
  );

  if (!reviewerAssignment) {
    throw new ApiError(403, "You are not invited to review this article");
  }

  // ------- Check Current Invitation Status ---------------
  if (reviewerAssignment.invitationResponse) {
    // Idempotent: if same response, treat as success
    if (reviewerAssignment.invitationResponse === response) {
      return res.status(200).json(
        new ApiResponse(
          200,
          {
            articleId,
            response,
            reviewDeadline: reviewerAssignment.reviewDeadline,
          },
          `Invitation already ${response}`,
        ),
      );
    }

    throw new ApiError(
      400,
      `Invitation already ${reviewerAssignment.invitationResponse}`,
    );
  }

  // ------- Check Invitation Deadline ---------------
  const now = new Date();
  if (
    reviewerAssignment.invitationDeadline &&
    now > reviewerAssignment.invitationDeadline
  ) {
    reviewerAssignment.invitationResponse = "expired";
    reviewerAssignment.status = "rejected";

    await article.save();

    throw new ApiError(403, "Invitation deadline has passed");
  }

  // ------- Update Invitation Status ---------------
  reviewerAssignment.invitationResponse = response;
  reviewerAssignment.respondedAt = now;

  if (response === "accepted") {
    reviewerAssignment.status = "accepted";
  } else {
    reviewerAssignment.status = "rejected";
  }

  // ------- History Log ---------------
  article.history.push({
    action: "review_invitation_responded",
    comment: `Reviewer ${currentUser.name} ${response} the invitation`,
    editorId: currentUser._id,
  });

  await article.save();

  // ------- Send Email to Editor ---------------
  const editorId = reviewerAssignment.assignedBy;
  if (editorId) {
    const editor = await User.findById(editorId);
    if (editor && editor.email) {
      const responseText = response === "accepted" ? "accepted" : "declined";
      const emailSubject = `Review Invitation ${response.toUpperCase()}: ${article.title}`;
      const htmlContent = reviewInvitationResponseEmail({
        editorName: editor.name,
        reviewerName: currentUser.name,
        articleTitle: article.title,
        response,
        responseText,
        reviewDeadline: reviewerAssignment.reviewDeadline,
      });

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch(() => {});
    }
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        articleId,
        response,
        reviewDeadline: reviewerAssignment.reviewDeadline,
      },
      `Invitation ${response} successfully`,
    ),
  );
});

const getMyAssignedArticlesController = asyncHandler(async (req, res) => {
  const reviewerId = req.user._id;

  // Find all articles where the user is in assignedReviewers array
  const articles = await Article.find({
    "assignedReviewers.userId": reviewerId,
  })
    .select("title status version createdAt assignedReviewers")
    .sort({ createdAt: -1 });

  // Return simplified list
  const articlesList = articles.map((article) => {
    const articleObj = article.toObject();

    // Find the current user's assignment details
    const myAssignment = articleObj.assignedReviewers.find(
      (reviewer) => reviewer.userId.toString() === reviewerId.toString(),
    );

    return {
      _id: articleObj._id,
      title: articleObj.title,
      status: articleObj.status,
      version: articleObj.version,
      createdAt: articleObj.createdAt,
      myReviewStatus: myAssignment?.status || "pending",
      assignedAt: myAssignment?.assignedAt,
    };
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        articlesList,
        "Assigned articles list fetched successfully",
      ),
    );
});

const getAssignedArticleDetailsController = asyncHandler(async (req, res) => {
  const reviewerId = req.user._id;
  const articleId = req.params.id;

  // Validate article ID
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID");
  }

  // Find the article and check if user is assigned as reviewer
  const article = await Article.findOne({
    _id: articleId,
    "assignedReviewers.userId": reviewerId,
  })
    .select(
      "title abstract keywords manuscriptFile authors version status history createdAt assignedReviewers",
    )
    .populate({
      path: "authors.userId",
      select: "name email affiliation ORCID",
    });

  if (!article) {
    throw new ApiError(
      404,
      "Article not found or you are not assigned as a reviewer",
    );
  }

  const articleObj = article.toObject();

  // Find the current user's assignment details
  const myAssignment = articleObj.assignedReviewers.find(
    (reviewer) => reviewer.userId.toString() === reviewerId.toString(),
  );

  // Check if the reviewer has already submitted a review
  const existingReview = await Review.findOne({
    articleId: articleId,
    reviewerId: reviewerId,
    version: articleObj.version,
  });

  // Return detailed information
  const detailedArticle = {
    _id: articleObj._id,
    title: articleObj.title,
    abstract: articleObj.abstract,
    keywords: articleObj.keywords,
    manuscriptFile: articleObj.manuscriptFile,
    authors: articleObj.authors,
    version: articleObj.version,
    status: articleObj.status,
    history: articleObj.history,
    createdAt: articleObj.createdAt,
    myReviewStatus: myAssignment?.status || "pending",
    assignedAt: myAssignment?.assignedAt,
    invitationResponse: myAssignment?.invitationResponse || null,
    invitationDeadline: myAssignment?.invitationDeadline || null,
    reviewDeadline: myAssignment?.reviewDeadline || null,
    myReview: existingReview
      ? {
          _id: existingReview._id,
          commentsToEditor: existingReview.commentsToEditor,
          commentsToAuthor: existingReview.commentsToAuthor,
          recommendation: existingReview.recommendation,
          reviewFile: existingReview.reviewFile,
          isCompleted: existingReview.isCompleted,
          createdAt: existingReview.createdAt,
          updatedAt: existingReview.updatedAt,
        }
      : null,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        detailedArticle,
        "Article details fetched successfully",
      ),
    );
});

export {
  respondToReviewInvitationController,
  getMyAssignedArticlesController,
  getAssignedArticleDetailsController,
};
