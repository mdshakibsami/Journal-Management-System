import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { Review } from "../../models/review.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ARTICLE_STATUS } from "../../constants/articleStatus.js";

const getPublishedArticlesController = asyncHandler(async (req, res) => {
  const articles = await Article.find({ status: ARTICLE_STATUS.PUBLISHED })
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

const getPublishedArticleDetailController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;

  const article = await Article.findOne({
    _id: articleId,
    status: ARTICLE_STATUS.PUBLISHED,
  })
    .select(
      "title abstract keywords doi authors publishedDate issue manuscriptFile proofCopyFile",
    )
    .populate([
      { path: "issue", select: "volume number year coverImage description" },
      { path: "authors.userId", select: "_id name affiliation ORCID email" },
    ]);

  if (!article) {
    throw new ApiError(404, "Published article not found");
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

const getAllIssuesController = asyncHandler(async (req, res) => {
  const issues = await Issue.find()
    .select("volume number year title publishedDate description")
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

const getLatestIssueController = asyncHandler(async (req, res) => {
  const latestIssue = await Issue.findOne()
    .sort({ year: -1, volume: -1, number: -1 })
    .populate({
      path: "articles",
      match: { status: ARTICLE_STATUS.PUBLISHED },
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

const getLatestIssuesForHomeController = asyncHandler(async (req, res) => {
  const latestIssues = await Issue.find()
    .sort({ year: -1, volume: -1, number: -1 })
    .limit(3)
    .select("volume number year title publishedDate description");

  return res
    .status(200)
    .json(
      new ApiResponse(200, latestIssues, "Latest issues fetched successfully"),
    );
});

const getLatestArticlesForHomeController = asyncHandler(async (req, res) => {
  const latestArticles = await Article.find({ status: ARTICLE_STATUS.PUBLISHED })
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

const getArticlesByIssueController = asyncHandler(async (req, res) => {
  const { volume, number } = req.params;

  const issue = await Issue.findOne({
    volume: parseInt(volume),
    number: parseInt(number),
  }).populate({
    path: "articles",
    match: { status: ARTICLE_STATUS.PUBLISHED },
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

const getPublishedArticleByIssueController = asyncHandler(async (req, res) => {
  const { volume, number, articleId } = req.params;

  if (!articleId || !mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID");
  }

  const article = await Article.findOne({
    _id: articleId,
    status: ARTICLE_STATUS.PUBLISHED,
  })
    .select(
      "title abstract keywords doi authors publishedDate issue manuscriptFile proofCopyFile",
    )
    .populate([
      { path: "issue", select: "volume number year coverImage description" },
      { path: "authors.userId", select: "_id name affiliation ORCID email" },
    ]);

  if (!article) {
    throw new ApiError(404, "Published article not found");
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
    .select("_id title abstract keywords status version createdAt owner")
    .populate("owner.userId", "name username")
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
          version: article.version,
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

export {
  getPublishedArticlesController,
  getPublishedArticleDetailController,
  getAllIssuesController,
  getLatestIssueController,
  getLatestIssuesForHomeController,
  getLatestArticlesForHomeController,
  getArticlesByIssueController,
  getPublishedArticleByIssueController,
  getAllArticlesController,
  getPublicSingleArticleController,
};
