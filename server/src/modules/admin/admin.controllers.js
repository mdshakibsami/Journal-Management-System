import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { User } from "../../models/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

//Create a volume
const createIssueController = asyncHandler(async (req, res) => {
  const { volume, number, year, description } = req.body;

  // ---------- Validation ----------
  if (!volume || !number || !year) {
    throw new ApiError(400, "Volume, issue number, and year are required");
  }

  // ---------- Prevent Duplicate Issue ----------
  const existingIssue = await Issue.findOne({ volume, number, year });
  if (existingIssue) {
    throw new ApiError(
      409,
      `Issue Volume ${volume}, Number ${number}, Year ${year} already exists`
    );
  }

  // ---------- Create Issue ----------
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
      "title abstract authors version acceptedDate createdAt updatedAt status"
    )
    .sort({ updatedAt: -1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, articles, "Accepted articles fetched successfully")
    );
});

// Get all the user (also allowed to editor)
const getAllUsersController = asyncHandler(async (_req, res) => {
  const users = await User.find()
    .select("-password -refreshToken")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, users, "All users fetched successfully"));
});

//  Publish Accepted Article to Issue
const publishArticleToIssueController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { issueId } = req.body;

  // ---------- Validate Input ----------
  if (!issueId) {
    throw new ApiError(400, "issueId is required");
  }

  // ---------- Fetch Article ----------
  const article = await Article.findById(articleId);
  if (!article) {
    throw new ApiError(404, "Article not found");
  }

  // ---------- Status Guards ----------
  if (article.status === "published") {
    throw new ApiError(400, "Article is already published");
  }
  if (article.status !== "accepted") {
    throw new ApiError(400, "Only accepted articles can be published");
  }

  if (article.issue) {
    throw new ApiError(400, "Article is already published");
  }

  // ---------- Fetch Issue ----------
  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  // ---------- Prevent Duplicate Linking ----------
  const alreadyInIssue = issue.articles.some(
    (id) => id.toString() === article._id.toString()
  );
  if (alreadyInIssue) {
    throw new ApiError(400, "Article already exists in this issue");
  }

  // ---------- Publish Article ----------
  article.status = "published";
  article.issue = issue._id;
  article.publishedDate = new Date();

  article.history.push({
    action: "article_published",
    comment: `Published in Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
  });

  await article.save();

  // ---------- Attach Article to Issue ----------
  issue.articles.push(article._id);

  // If issue has no publishedDate yet, set it (first article in issue)
  if (!issue.publishedDate) {
    issue.publishedDate = new Date();
  }

  await issue.save();

  // ---------- Response ----------
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        articleId: article._id,
        issueId: issue._id,
        status: article.status,
        publishedDate: article.publishedDate,
      },
      "Article published successfully"
    )
  );
});

export {
  getAcceptedArticlesController,
  getAllIssueIdsController,
  publishArticleToIssueController,
  createIssueController,
  getAllUsersController,
};
