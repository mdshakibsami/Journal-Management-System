import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import path from "path";
import { User } from "../../models/user.model.js";
import { Review } from "../../models/review.model.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";

// ==================== CLOUDINARY IMPORTS ====================
import { uploadFileToCloudinary } from "../../Cloudinary/index.js";

// ==================== FILE STORAGE MIGRATION ====================
// IMPORTANT: This module has been migrated from local disk storage to Cloudinary
//
// OLD BEHAVIOR (Commented Out):
// - Manuscript files stored in: /server/uploads/article/
// - Files stored as local paths: "uploads/article/filename.pdf"
// - Deletion used: fs.unlinkSync()
//
// NEW BEHAVIOR (Currently Active):
// - Manuscript files stored on Cloudinary: https://res.cloudinary.com/cloud_name/.../
// - Files stored as Cloudinary URLs (secure_url)
// - Deletion uses Cloudinary API via deleteFileIfExists()
// - Folder structure: /JMS/articles/manuscripts (for manuscripts), /JMS/articles/proofCopies
//
// ACCESSING FILES:
// - Manuscript files are accessed via API responses (manuscriptFile field contains Cloudinary URL)
// - Frontend should use Cloudinary URLs directly, not /uploads routes
// - No file serving endpoint needed - clients redirect to Cloudinary CDN
// ============================================================

// ##################### PUBLIC CONTROLLERS #########################################

// Get all published articles (minimal info)
const getPublishedArticlesController = asyncHandler(async (req, res) => {
  const articles = await Article.find({ status: "published" })
    .select("title abstract authors publishedDate issue doi")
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
  })
    .select(
      "title abstract keywords doi authors publishedDate issue manuscriptFile proofCopyFile",
    )
    .populate([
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

// Get all issues/volumes (Public)
const getAllIssuesController = asyncHandler(async (req, res) => {
  const issues = await Issue.find()
    .select("volume number year publishedDate description")
    .sort({ year: -1, volume: -1, number: -1 });

  // Group issues by year
  const groupedByYear = issues.reduce((acc, issue) => {
    const year = issue.year;
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(issue);
    return acc;
  }, {});

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { issues, groupedByYear },
        "Issues fetched successfully",
      ),
    );
});

// Get latest issue (Public)
const getLatestIssueController = asyncHandler(async (req, res) => {
  const latestIssue = await Issue.findOne()
    .sort({ year: -1, volume: -1, number: -1 })
    .populate({
      path: "articles",
      match: { status: "published" },
      select: "title abstract authors keywords publishedDate manuscriptFile",
      populate: {
        path: "authors.userId",
        select: "name affiliation",
      },
    });

  if (!latestIssue) {
    return res.status(404).json(new ApiResponse(404, null, "No issues found"));
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, latestIssue, "Latest issue fetched successfully"),
    );
});

// Get latest 3 issues for homepage (Public)
const getLatestIssuesForHomeController = asyncHandler(async (req, res) => {
  const latestIssues = await Issue.find()
    .sort({ year: -1, volume: -1, number: -1 })
    .limit(3)
    .select("volume number year publishedDate description");

  return res
    .status(200)
    .json(
      new ApiResponse(200, latestIssues, "Latest issues fetched successfully"),
    );
});

// Get latest 4 published articles for homepage (Public)
const getLatestArticlesForHomeController = asyncHandler(async (req, res) => {
  const latestArticles = await Article.find({ status: "published" })
    .sort({ publishedDate: -1 })
    .limit(4)
    .select("title abstract authors keywords publishedDate issue")
    .populate({
      path: "issue",
      select: "volume number year",
    })
    .populate({
      path: "authors.userId",
      select: "name affiliation",
    });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        latestArticles,
        "Latest articles fetched successfully",
      ),
    );
});

// Get articles by issue (Public)
const getArticlesByIssueController = asyncHandler(async (req, res) => {
  const { volume, number } = req.params;

  const issue = await Issue.findOne({
    volume: parseInt(volume),
    number: parseInt(number),
  }).populate({
    path: "articles",
    match: { status: "published" },
    select: "title abstract authors keywords publishedDate manuscriptFile",
    populate: {
      path: "authors.userId",
      select: "name affiliation",
    },
  });

  if (!issue) {
    return res.status(404).json(new ApiResponse(404, null, "Issue not found"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, issue, "Issue articles fetched successfully"));
});

// Get published article detail within a volume/issue (Public)
const getPublishedArticleByIssueController = asyncHandler(async (req, res) => {
  const { volume, number, articleId } = req.params;

  console.log("Fetching article:", { volume, number, articleId });

  // Validate articleId is a valid MongoDB ObjectId
  if (!articleId || !mongoose.Types.ObjectId.isValid(articleId)) {
    console.log("Invalid articleId:", articleId);
    return res
      .status(400)
      .json(new ApiResponse(400, null, "Invalid article ID"));
  }

  // Find the published article directly by ID
  const article = await Article.findOne({
    _id: articleId,
    status: "published",
  }).populate([
    { path: "issue", select: "volume number year coverImage description" },
    { path: "authors.userId", select: "_id name affiliation ORCID email" },
  ]);

  if (!article) {
    console.log("Article not found or not published:", articleId);
    return res
      .status(404)
      .json(new ApiResponse(404, null, "Published article not found"));
  }

  // Get issue info from URL params if article.issue is not populated
  let issueInfo = article.issue;
  if (!issueInfo) {
    issueInfo = await Issue.findOne({
      volume: parseInt(volume),
      number: parseInt(number),
    }).select("volume number year coverImage description");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { article, issue: issueInfo },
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

  // --------- Validate required fields ---------
  if (!title || !abstract || !keywords || !authors) {
    throw new ApiError(400, "All fields are required.");
  }
  console.log("File", req.file);

  if (!req.file) {
    throw new ApiError(400, "Manuscript PDF is required. 22");
  }
  
  try {
    // ==================== NEW CLOUDINARY UPLOAD ====================
    const uploadResult = await uploadFileToCloudinary(
      req.file,
      "JMS/articles/manuscripts",
      "raw" // PDFs are raw files
    );
    
    const manuscriptUrl = uploadResult.url;

    // --------- Parse authors JSON array ---------
    let parsedAuthors = [];
    try {
      parsedAuthors = JSON.parse(authors);
    } catch (e) {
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
      manuscriptFile: manuscriptUrl, // Store Cloudinary URL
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
    throw new ApiError(500, "Server error while submitting article: " + error.message);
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
  const article = await Article.findById(articleId).populate(
    "assignedReviewers.userId",
    "name email",
  );
  console.log(article);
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
        throw new ApiError(400, "Invalid authors format (must be JSON array).");
      }
      article.authors = parsedAuthors;
    }

    // ---------- Replace manuscript if uploaded ----------
    if (req.file) {
      // ==================== NEW CLOUDINARY UPLOAD ====================
      // Delete old file from Cloudinary
      if (article.manuscriptFile) {
        await deleteFileIfExists(article.manuscriptFile);
      }

      // Upload new file
      const uploadResult = await uploadFileToCloudinary(
        req.file,
        "JMS/articles/manuscripts",
        "raw"
      );

      article.manuscriptFile = uploadResult.url;
      article.version += 1;
    }

    // ---------- Update status if revision ----------
    const wasRevisionRequired = article.status === "revision_required";
    console.log(
      "Current status:",
      article.status,
      "| wasRevisionRequired:",
      wasRevisionRequired,
    );
    if (wasRevisionRequired) {
      article.status = "revised";
      console.log("Status changed to revised");
    }

    // ---------- Add history ----------
    article.history.push({
      action: "Article updated",
      comment: "Article updated by author",
      editorId: null,
      date: new Date(),
    });

    await article.save();

    // ---------- Send email to reviewers if article was revised ----------
    if (wasRevisionRequired && article.assignedReviewers?.length > 0) {
      const acceptedReviewers = article.assignedReviewers.filter(
        (reviewer) => reviewer.invitationResponse === "accepted",
      );

      for (const reviewer of acceptedReviewers) {
        const reviewerUser = reviewer.userId;
        if (reviewerUser?.email) {
          const emailSubject = `Article Revised: "${article.title}" - Please Review Again`;
          const htmlContent = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">Article Revision Submitted</h2>
              <p>Dear ${reviewerUser.name || "Reviewer"},</p>
              <p>The author has submitted a revised version of the article you previously reviewed:</p>
              <div style="background-color: #f3f4f6; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0;">
                <h4 style="margin: 0 0 10px 0; color: #1f2937;">${
                  article.title
                }</h4>
                <p style="margin: 0; color: #4b5563;">Version: ${
                  article.version
                }</p>
              </div>
              <p>Please log in to the system to review the updated manuscript at your earliest convenience.</p>
              <p>Thank you for your continued contribution to the peer review process.</p>
              <p>Best regards,<br/>Editorial Team</p>
            </div>
          `;

          sendingGeneralEmail({
            email: reviewerUser.email,
            subject: emailSubject,
            htmlContent,
          }).catch((err) =>
            console.error(
              `Failed to send revision email to ${reviewerUser.email}:`,
              err.message,
            ),
          );
        }
      }
    }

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
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
          <h3>Dear ${editor.name},</h3>
          <p>Reviewer <strong>${
            currentUser.name
          }</strong> has submitted a review for the article <strong>"${
            article.title
          }"</strong>.</p>
          <div style="margin: 20px 0; padding: 15px; background: #f3f4f6; border-left: 4px solid #4f46e5;">
            <p><strong>Recommendation:</strong> ${recommendationText}</p>
            ${
              review.commentsToAuthor
                ? `<p><strong>Comments to Author:</strong></p><p>${review.commentsToAuthor}</p>`
                : ""
            }
            ${
              review.commentsToEditor
                ? `<p><strong>Comments to Editor (Private):</strong></p><p>${review.commentsToEditor}</p>`
                : ""
            }
          </div>
          <p>Please log in to your editor dashboard to view the complete review details.</p>
          <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
            This is an automated email from the Journal Management System.
          </p>
        </div>
      `;

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch((err) =>
        console.error(
          `Failed to send review notification to ${editor.email}:`,
          err.message,
        ),
      );
    }
  }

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

  // ------- Send Email to Editor ---------------
  const editorId = reviewerAssignment.assignedBy;
  if (editorId) {
    const editor = await User.findById(editorId);
    if (editor && editor.email) {
      const responseText = response === "accepted" ? "accepted" : "declined";
      const emailSubject = `Review Invitation ${response.toUpperCase()}: ${
        article.title
      }`;

      const htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
          <h3>Dear ${editor.name},</h3>
          <p>Reviewer <strong>${
            currentUser.name
          }</strong> has <strong>${responseText}</strong> the review invitation for the article <strong>"${
            article.title
          }"</strong>.</p>
          ${
            response === "accepted"
              ? `
            <div style="margin: 20px 0; padding: 15px; background: #dcfce7; border-left: 4px solid #22c55e;">
              <p><strong>Status:</strong> The reviewer has accepted and will submit their review by <strong>${reviewerAssignment.reviewDeadline.toLocaleDateString()}</strong>.</p>
            </div>
          `
              : `
            <div style="margin: 20px 0; padding: 15px; background: #fee2e2; border-left: 4px solid #ef4444;">
              <p><strong>Status:</strong> The reviewer has declined this review request. You may need to assign another reviewer.</p>
            </div>
          `
          }
          <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
            This is an automated email from the Journal Management System.
          </p>
        </div>
      `;

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch((err) =>
        console.error(
          `Failed to send invitation response notification to ${editor.email}:`,
          err.message,
        ),
      );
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
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
          <h3>Dear ${editor.name},</h3>
          <p>Reviewer <strong>${
            currentUser.name
          }</strong> has updated their review for the article <strong>"${
            article.title
          }"</strong>.</p>
          <div style="margin: 20px 0; padding: 15px; background: #f3f4f6; border-left: 4px solid #4f46e5;">
            <p><strong>Recommendation:</strong> ${recommendationText}</p>
            ${
              review.commentsToAuthor
                ? `<p><strong>Comments to Author:</strong></p><p>${review.commentsToAuthor}</p>`
                : ""
            }
            ${
              review.commentsToEditor
                ? `<p><strong>Comments to Editor (Private):</strong></p><p>${review.commentsToEditor}</p>`
                : ""
            }
          </div>
          <p>Please log in to your editor dashboard to view the updated review details.</p>
          <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
            This is an automated email from the Journal Management System.
          </p>
        </div>
      `;

      sendingGeneralEmail({
        email: editor.email,
        subject: emailSubject,
        htmlContent,
      }).catch((err) =>
        console.error(
          `Failed to send review update notification to ${editor.email}:`,
          err.message,
        ),
      );
    }
  }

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

// Accept article by admin or editor controller
const acceptArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;

  const article = await Article.findById(articleId).populate("owner.userId");
  if (!article) throw new ApiError(404, "Article not found");
  if (article.status === "accepted")
    throw new ApiError(400, "This is already accepted by the editor");

  article.status = "accepted";
  article.acceptedBy = currentUser._id;
  article.acceptedAt = new Date();
  article.history.push({
    action: "accepted",
    comment: `Article accepted by ${currentUser.name}`,
    editorId: currentUser._id,
  });

  await article.save();

  // ------- Send Congratulation Email to Author -------
  const author = article.owner.userId;
  if (author && author.email) {
    const emailSubject = `Congratulations! Your Article Has Been Accepted: ${article.title}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
        <h2 style="color: #22c55e;">🎉 Congratulations, ${author.name}!</h2>
        
        <p>We are delighted to inform you that your article <strong>"${article.title}"</strong> has been <strong>accepted for publication</strong>!</p>
        
        <div style="margin: 20px 0; padding: 15px; background: #dcfce7; border-left: 4px solid #22c55e;">
          <p><strong>Next Steps:</strong></p>
          <ol style="margin: 10px 0; padding-left: 20px;">
            <li>Please <strong>review and sign the publication contract</strong> (attached or available in your dashboard)</li>
            <li>Upload the <strong>proof copy</strong> of your manuscript with any final corrections</li>
            <li>Submit the signed contract along with the proof copy</li>
          </ol>
        </div>
        
        <p><strong>What happens next?</strong></p>
        <ul style="margin: 10px 0; padding-left: 20px;">
          <li>Our production team will process your proof copy</li>
          <li>Your article will be assigned to the next available issue</li>
          <li>You will be notified once your article is published</li>
          <li>Your article will be available online and in print</li>
        </ul>
        
        <p style="margin-top: 24px; color: #555;">
          Please log in to your author dashboard to access the contract and submit the proof copy.
        </p>
        
        <p style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #ddd; font-size: 0.9em; color: #666;">
          If you have any questions regarding the publication process or need assistance with the contract and proof copy submission, please contact our editorial team.
        </p>
        
        <p style="margin-top: 16px; font-size: 0.85em; color: #999;">
          This is an automated email from the Journal Management System.
        </p>
      </div>
    `;

    sendingGeneralEmail({
      email: author.email,
      subject: emailSubject,
      htmlContent,
    }).catch((err) =>
      console.error(
        `Failed to send acceptance email to ${author.email}:`,
        err.message,
      ),
    );
  }

  // ------- Send Contract Email to Author -------
  if (author && author.email) {
    const emailSubject = `Publication Contract for: ${article.title}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
        <h3>Publication Contract Agreement</h3>
        
        <p>Dear ${author.name},</p>
        
        <p>As your article <strong>"${
          article.title
        }"</strong> has been accepted for publication, we require you to review and sign the publication contract below.</p>
        
        <div style="margin: 20px 0; padding: 20px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px;">
          <h4 style="margin-top: 0;">PUBLICATION CONTRACT</h4>
          
          <p><strong>Article Title:</strong> ${article.title}</p>
          <p><strong>Authors:</strong> ${article.authors
            .map((a) => a.name)
            .join(", ")}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          
          <h5>Terms of Agreement:</h5>
          <ol style="font-size: 0.95em; line-height: 1.8;">
            <li>The author(s) grant the journal exclusive publication rights for the submitted article.</li>
            <li>The author(s) confirm that the article is original and has not been previously published.</li>
            <li>The author(s) agree to the editing and publication process as outlined by the journal.</li>
            <li>The author(s) retain the right to use the article for academic and non-commercial purposes.</li>
            <li>The author(s) acknowledge receipt of the publication contract and agree to its terms.</li>
          </ol>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
          
          <p><strong>Signature:</strong> _____________________</p>
          <p><strong>Date:</strong> _____________________</p>
        </div>
        
        <div style="margin: 20px 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b;">
          <p><strong>⚠️ Important:</strong></p>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>Print and sign this contract, or sign it digitally if available</li>
            <li>Return the signed contract along with your proof copy</li>
            <li>Submission deadline: ${new Date(
              new Date().getTime() + 14 * 24 * 60 * 60 * 1000,
            ).toLocaleDateString()} (14 days from now)</li>
          </ul>
        </div>
        
        <p style="margin-top: 24px; color: #555;">
          Please log in to your author dashboard to upload the signed contract and proof copy.
        </p>
        
        <p style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #ddd; font-size: 0.9em; color: #666;">
          If you have any questions about the contract or need clarification on any terms, please contact our editorial office immediately. We are here to help!
        </p>
        
        <p style="margin-top: 16px; font-size: 0.85em; color: #999;">
          This is an automated email from the Journal Management System.
        </p>
      </div>
    `;

    sendingGeneralEmail({
      email: author.email,
      subject: emailSubject,
      htmlContent,
    }).catch((err) =>
      console.error(
        `Failed to send contract email to ${author.email}:`,
        err.message,
      ),
    );
  }

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Article accepted successfully"));
});

// Mark revision required by admin or editor controller
const requestRevisionController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { message, revisionType } = req.body;
  const currentUser = req.user;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Message to author is required");
  }

  // Validate revision type
  const validRevisionTypes = ["minor_revision", "major_revision"];
  const finalRevisionType = validRevisionTypes.includes(revisionType)
    ? revisionType
    : "revision_required";

  // Console log the revision request details
  console.log("=== Revision Request Received ===");
  console.log("Article ID:", articleId);
  console.log("Revision Type:", finalRevisionType);
  console.log("Editor Message:", message.trim());
  console.log("Editor ID:", currentUser._id);
  console.log("=================================");

  const article = await Article.findById(articleId).populate("owner.userId");
  if (!article) throw new ApiError(404, "Article not found");

  article.status = "revision_required";
  article.history.push({
    action: finalRevisionType,
    comment: message.trim(),
    editorId: currentUser._id,
  });

  // Store editor's comment in article's editorCommentsToAuthor array
  article.editorCommentsToAuthor.push({
    comment: message.trim(),
    revisionType: finalRevisionType,
    date: new Date(),
    editorId: currentUser._id,
  });

  await article.save();

  console.log("Editor comment added to article:", {
    articleId,
    revisionType: finalRevisionType,
    editorMessage: message.trim(),
    totalEditorComments: article.editorCommentsToAuthor.length,
  });

  // ------- Send Email to Author ---------------
  const author = article.owner.userId;
  if (author && author.email) {
    const emailSubject = `Revision Required: ${article.title}`;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #111; line-height: 1.5;">
        <h3>Dear ${author.name},</h3>
        <p>Your article <strong>"${
          article.title
        }"</strong> has been reviewed and requires revisions before it can be accepted.</p>
        
        <div style="margin: 20px 0; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b;">
          <p><strong>Editor's Comments:</strong></p>
          <p style="white-space: pre-wrap; font-style: italic;">${message.trim()}</p>
        </div>
        
        <p>Please make the necessary revisions and resubmit your article. Once you have completed the revisions, you can update your article through your author dashboard.</p>
        
        <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
          If you have any questions or need clarification on the required revisions, please contact the editor.
        </p>
        <p style="margin-top: 24px; font-size: 0.85em; color: #555;">
          This is an automated email from the Journal Management System.
        </p>
      </div>
    `;

    sendingGeneralEmail({
      email: author.email,
      subject: emailSubject,
      htmlContent,
    }).catch((err) =>
      console.error(
        `Failed to send revision request notification to ${author.email}:`,
        err.message,
      ),
    );
  }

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
  getAllIssuesController,
  getLatestIssueController,
  getArticlesByIssueController,
  getPublishedArticleByIssueController,
  getLatestIssuesForHomeController,
  getLatestArticlesForHomeController,
};
