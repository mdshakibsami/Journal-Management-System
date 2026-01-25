import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import path from "path";
import { User } from "../../models/user.model.js";
import { Review } from "../../models/review.model.js";

// ##################### PUBLIC CONTROLLERS #########################################

// Get all published articles (minimal info)
const getPublishedArticlesController = asyncHandler(async (req, res) => {
  const articles = await Article.find({ status: "published" })
    .select("title abstract authors publishedDate issue")
    .populate({
      path: "issue",
      select: "volume number year",
    })
    .sort({ publishedDate: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, articles, "Published articles fetched successfully"),
    );
});

// Get full details of a published article
const getPublishedArticleDetailController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;

  const article = await Article.findOne({
    _id: articleId,
    status: "published",
  }).populate([
    { path: "issue", select: "volume number year coverImage description" },
    { path: "authors.userId", select: "_id name affiliation ORCID email" },
    {
      path: "reviews",
      select:
        "reviewerId commentsToAuthor recommendation reviewFile isCompleted",
      populate: { path: "reviewerId", select: "name email" },
    },
  ]);

  if (!article) {
    return res
      .status(404)
      .json({ status: 404, message: "Published article not found" });
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        article,
        "Published article details fetched successfully",
      ),
    );
});

// ##################### CONTROLLERS #########################################
const getAllArticlesController = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  // Build filter query
  const filter = {};
  if (status) {
    filter.status = status;
  }

  // Pagination
  const skip = (page - 1) * limit;

  const articles = await Article.find(filter)
    .select("_id title abstract keywords status version createdAt")
    .populate("owner", "name username")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Article.countDocuments(filter);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        articles,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      },
      "Articles fetched successfully",
    ),
  );
});

const getPublicSingleArticleController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await Article.findById(id)
    .select(
      "_id title abstract keywords manuscriptFile status version publishedDate history createdAt updatedAt assignedReviewers",
    )
    .populate(
      "assignedReviewers.userId",
      "name email username expertise organization ORCID profileImage",
    );

  if (!article) throw new ApiError(404, "Article not found");

  // Fetch reviews for each assigned reviewer
  const articleWithReviews = article.toObject();

  if (
    articleWithReviews.assignedReviewers &&
    articleWithReviews.assignedReviewers.length > 0
  ) {
    articleWithReviews.assignedReviewers = await Promise.all(
      articleWithReviews.assignedReviewers.map(async (reviewer) => {
        // Find the review for this reviewer on this article
        const review = await Review.findOne({
          articleId: id,
          reviewerId: reviewer.userId._id,
        }).select(
          "commentsToEditor commentsToAuthor recommendation reviewFile isCompleted createdAt updatedAt",
        );

        return {
          // Reviewer Info
          userId: reviewer.userId,
          assignedBy: reviewer.assignedBy,
          assignedAt: reviewer.assignedAt,

          // Invitation Response Info
          invitationResponse: reviewer.invitationResponse || null,
          respondedAt: reviewer.respondedAt || null,
          invitationDeadline: reviewer.invitationDeadline || null,
          reviewDeadline: reviewer.reviewDeadline || null,

          // Assignment Status
          status: reviewer.status || "pending",

          // Review Content (if submitted)
          review: review || null,
        };
      }),
    );
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        articleWithReviews,
        "Article details fetched successfully",
      ),
    );
});

// ##################### PRIVATE CONTROLLERS #########################################

// ==================== ARTICLE CONTROLLERS ==========================================
// Add a article
const submitArticleController = asyncHandler(async (req, res) => {
  const { title, abstract, keywords, authors } = req.body;
  const userId = req.user._id;

  const deleteArticleResources = () => {
    if (req.file) deleteFileIfExists(req.file.path);
  };

  // --------- Validate required fields ---------
  if (!title || !abstract || !keywords || !authors) {
    deleteArticleResources();
    throw new ApiError(400, "All fields are required.");
  }
  console.log("File", req.file);

  if (!req.file) {
    throw new ApiError(400, "Manuscript PDF is required. 22");
  }
  try {
    const manuscriptFile = req.file;

    // --------- Store relative paths ---------
    const manuscriptPath = path
      .relative(process.cwd(), manuscriptFile.path)
      .replace(/\\/g, "/");

    // --------- Parse authors JSON array ---------
    let parsedAuthors = [];
    try {
      parsedAuthors = JSON.parse(authors);
    } catch (e) {
      deleteArticleResources();
      throw new ApiError(400, "Invalid authors format (must be JSON array).");
    }

    // --------- Parse keywords ---------
    const parsedKeywords = keywords
      ? keywords.split(",").map((k) => k.trim())
      : [];

    // --------- Create article data ---------
    const newArticleData = {
      title,
      abstract,
      keywords: parsedKeywords,
      manuscriptFile: manuscriptPath,
      authors: parsedAuthors,
      owner: { userId },
      status: "submitted",
      version: 1,
      history: [
        {
          action: "Article submitted",
          comment: "Initial submission by author",
          editorId: null,
          date: new Date(),
        },
      ],
    };
    await Article.create(newArticleData);
    const createdArticle = await Article.findOne({
      "owner.userId": userId,
      title,
    }).select("_id title status version createdAt updatedAt");

    return res
      .status(201)
      .json(
        new ApiResponse(201, createdArticle, "Article submitted successfully"),
      );
  } catch (error) {
    deleteArticleResources();
    throw new ApiError(500, "Server error while submitting article.");
  }
});

// Edit a article by owner
const updateArticleController = asyncHandler(async (req, res) => {
  console.log("hit me");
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
      deleteFileIfExists(article.manuscriptFile);

      article.manuscriptFile = path
        .relative(process.cwd(), req.file.path)
        .replace(/\\/g, "/");

      article.version += 1;
    }

    // ---------- Update status if revision ----------
    if (article.status === "revision_required") {
      article.status = "revised";
      console.log("revised");
    }
    console.log("Not revised");

    // ---------- Add history ----------
    article.history.push({
      action: "Article updated",
      comment: "Article updated by author",
      editorId: null,
      date: new Date(),
    });

    await article.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          _id: article._id,
          title: article.title,
          status: article.status,
          version: article.version,
          updatedAt: article.updatedAt,
        },
        "Article updated successfully",
      ),
    );
  } catch (error) {
    rollbackNewFiles();
    throw error;
  }
});

// Delete a article by owner
const deleteArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const userId = req.user._id;
  // Fetch Article
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // Delete Article
  await article.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, { articleId }, "Article deleted successfully"));
});

// ==================== REVIEWERS/REVIEW ==========================================

// Submit a review by a reviewer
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

  return res
    .status(201)
    .json(new ApiResponse(201, review, "Review submitted successfully"));
});

// Accept or Reject a Review Invitation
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

// Edit a review by a reviewer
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

  return res
    .status(200)
    .json(new ApiResponse(200, review, "Review updated successfully"));
});

// Get all the review of a article
const getArticleReviewersController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId).populate({
    path: "assignedReviewers.userId",
    select: "_id name email",
  });

  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ------- Fetch Reviews for This Article ---------------
  const reviews = await Review.find({ articleId });

  // ------- Merge Reviews with Assigned Reviewers ---------------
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

// ==================== ACCEPTED / REVISION REQUIRED Article ======================

// Accepted article by admin or editor controller
const acceptArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;

  const article = await Article.findById(articleId);
  if (!article) throw new ApiError(404, "Article not found");
  if (article.status === "accepted")
    throw new ApiError(400, "This is already accepted by the editor");

  article.status = "accepted";
  article.history.push({
    action: "accepted",
    comment: `Article accepted by ${currentUser.name}`,
    editorId: currentUser._id,
  });

  await article.save();

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Article accepted successfully"));
});

// Mark revision required by admin or editor controller
const requestRevisionController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { message } = req.body;
  const currentUser = req.user;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Message to author is required");
  }

  const article = await Article.findById(articleId);
  if (!article) throw new ApiError(404, "Article not found");

  article.status = "revision_required";
  article.history.push({
    action: "revision_required",
    comment: message.trim(),
    editorId: currentUser._id,
  });

  await article.save();

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Revision requested successfully"));
});

// Get all articles assigned to the logged-in reviewer (list view)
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

// Get detailed information of a specific assigned article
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
  submitArticleController,
  getAllArticlesController,
  getPublicSingleArticleController,
  updateArticleController,
  getArticleReviewersController,
  submitReviewController,
  editReviewController,
  acceptArticleController,
  requestRevisionController,
  getPublishedArticlesController,
  getPublishedArticleDetailController,
  deleteArticleController,
  getMyAssignedArticlesController,
  getAssignedArticleDetailsController,
  respondToReviewInvitationController,
};
