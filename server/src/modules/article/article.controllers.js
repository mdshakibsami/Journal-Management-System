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
      new ApiResponse(200, articles, "Published articles fetched successfully")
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
        "Published article details fetched successfully"
      )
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
    .select("_id title abstract keywords status version coverImage createdAt")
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
      "Articles fetched successfully"
    )
  );
});

const getPublicSingleArticleController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const article = await Article.findById(id)
    .select(
      "_id title abstract keywords authors manuscriptFile coverImage status version publishedDate history createdAt updatedAt"
    )
    .populate("owner", "name email username")
    .populate("authors.userId", "name email ORCID");

  if (!article) throw new ApiError(404, "Article not found");

  return res
    .status(200)
    .json(
      new ApiResponse(200, article, "Article details fetched successfully")
    );
});

// ##################### PRIVATE CONTROLLERS #########################################

// ==================== ARTICLE CONTROLLERS ==========================================
// Add a article
const submitArticleController = asyncHandler(async (req, res) => {
  const { title, abstract, keywords, authors } = req.body;
  const userId = req.user._id;

  const deleteArticleResources = () => {
    if (req.files?.manuscript?.[0])
      deleteFileIfExists(req.files.manuscript[0].path);
    if (req.files?.cover?.[0]) deleteFileIfExists(req.files.cover[0].path);
  };

  // --------- Validate required fields ---------
  if (!title || !abstract || !keywords || !authors) {
    deleteArticleResources();
    throw new ApiError(400, "All fields are required.");
  }

  if (!req.files || !req.files.manuscript || !req.files.manuscript[0]) {
    deleteArticleResources();
    throw new ApiError(400, "Manuscript PDF is required.");
  }

  if (!req.files.cover || !req.files.cover[0]) {
    deleteArticleResources();
    throw new ApiError(400, "Cover image is required.");
  }
  try {
    const manuscriptFile = req.files.manuscript[0];
    const coverFile = req.files.cover[0];

    // --------- Store relative paths ---------
    const manuscriptPath = path
      .relative(process.cwd(), manuscriptFile.path)
      .replace(/\\/g, "/");

    const coverPath = coverFile
      ? path.relative(process.cwd(), coverFile.path).replace(/\\/g, "/")
      : null;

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
      coverImage: coverPath,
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
        new ApiResponse(201, createdArticle, "Article submitted successfully")
      );
  } catch (error) {
    deleteArticleResources();
    throw new ApiError(500, "Server error while submitting article.");
  }
});

// Edit a article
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
    if (req.files?.manuscript?.[0]) {
      deleteFileIfExists(req.files.manuscript[0].path);
    }
    if (req.files?.cover?.[0]) {
      deleteFileIfExists(req.files.cover[0].path);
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
        rollbackNewFiles();
        throw new ApiError(400, "Invalid authors format (must be JSON array).");
      }
      article.authors = parsedAuthors;
    }

    // ---------- Replace manuscript if uploaded ----------
    if (req.files?.manuscript?.[0]) {
      deleteFileIfExists(article.manuscriptFile);

      article.manuscriptFile = path
        .relative(process.cwd(), req.files.manuscript[0].path)
        .replace(/\\/g, "/");

      article.version += 1;
    }

    // ---------- Replace cover if uploaded ----------
    if (req.files?.cover?.[0]) {
      deleteFileIfExists(article.coverImage);

      article.coverImage = path
        .relative(process.cwd(), req.files.cover[0].path)
        .replace(/\\/g, "/");
    }

    // ---------- Update status if revision ----------
    if (article.status === "revision_required") {
      article.status = "revised";
    }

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
        "Article updated successfully"
      )
    );
  } catch (error) {
    rollbackNewFiles();
    throw error;
  }
});

// ==================== REVIEWERS/REVIEW ==========================================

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
    article.assignedReviewers.map((r) => r.userId.toString())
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
    (r) => r.userId.toString() === reviewerId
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
      "Reviewer has already submitted a review and cannot be removed"
    );
  }

  // ----------------- Remove Reviewer (Append-safe) -----------------------------------
  article.assignedReviewers.splice(reviewerIndex, 1);

  // ----------------- Update Article Status (Optional) -----------------------------------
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
      `Recommendation must be one of: ${validRecommendations.join(", ")}`
    );
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ------- Check Reviewer Assignment ---------------
  const reviewerAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString()
  );

  if (!reviewerAssignment) {
    throw new ApiError(403, "You are not assigned to review this article");
  }

  // ------- Prevent Duplicate Submission ---------------
  const existingReview = await Review.findOne({
    articleId,
    reviewerId: currentUser._id,
  });

  if (existingReview) {
    throw new ApiError(
      400,
      "You have already submitted a review for this article"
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
      `Recommendation must be one of: ${validRecommendations.join(", ")}`
    );
  }

  // ------- Fetch Article ---------------
  const article = await Article.findById(articleId);
  if (!article) throw new ApiError(404, "Article not found");

  // ------- Check Reviewer Assignment ---------------
  const reviewerAssignment = article.assignedReviewers.find(
    (r) => r.userId.toString() === currentUser._id.toString()
  );
  if (!reviewerAssignment) {
    throw new ApiError(403, "You are not assigned to review this article");
  }

  // ------- Fetch Existing Review ---------------
  const review = await Review.findOne({
    articleId,
    reviewerId: currentUser._id,
  });

  if (!review) {
    throw new ApiError(
      404,
      "No existing review found. Submit a new review instead."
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
      (rev) => rev.reviewerId.toString() === r.userId._id.toString()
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
        "Reviewers and their reviews fetched successfully"
      )
    );
});

// ==================== ACCEPTED Article ==========================================

// Accepted article by admin or editor controller
const acceptArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;

  // Fetch the article
  const article = await Article.findById(articleId);

  if (!article) throw new ApiError(404, "Article not found");

  if (article.status === "accepted")
    throw new ApiError(400, "This is already accepted by the editor");

  // Update article status
  article.status = "accepted";

  // Log history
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

export {
  submitArticleController,
  getAllArticlesController,
  getPublicSingleArticleController,
  updateArticleController,
  assignReviewersController,
  removeReviewerController,
  getArticleReviewersController,
  submitReviewController,
  editReviewController,
  acceptArticleController,
  getPublishedArticlesController,
  getPublishedArticleDetailController,
};
