import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import { uploadFileToCloudinary } from "../../cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import { articleRejectedEmail } from "../../utils/emailTemplates/index.js";
import { logger } from "../../utils/logger.js";
import { runInTransaction } from "../../utils/transaction.js";
import {
  ARTICLE_STATUS,
  canTransition,
} from "../../constants/articleStatus.js";

const createIssueController = asyncHandler(async (req, res) => {
  const { volume, number, year, title, description } = req.body;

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
    title: title || "",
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
    .select("_id volume number year title publishedDate description articles")
    .populate({
      path: "articles",
      match: { status: ARTICLE_STATUS.PUBLISHED },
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
    status: ARTICLE_STATUS.ACCEPTED,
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

const publishArticleToIssueController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { issueId } = req.body;

  const published = await runInTransaction(async (session) => {
    const article = await Article.findById(articleId).session(session);
    if (!article) {
      throw new ApiError(404, "Article not found");
    }

    if (article.status === ARTICLE_STATUS.PUBLISHED) {
      throw new ApiError(400, "Article is already published");
    }
    if (!canTransition(article.status, ARTICLE_STATUS.PUBLISHED)) {
      throw new ApiError(400, "Only accepted articles can be published");
    }
    if (article.issue) {
      throw new ApiError(400, "Article is already published");
    }

    const issue = await Issue.findById(issueId).session(session);
    if (!issue) {
      throw new ApiError(404, "Issue not found");
    }

    const alreadyInIssue = issue.articles.some(
      (id) => id.toString() === article._id.toString(),
    );
    if (alreadyInIssue) {
      throw new ApiError(400, "Article already exists in this issue");
    }

    article.status = ARTICLE_STATUS.PUBLISHED;
    article.issue = issue._id;
    article.publishedDate = new Date();
    article.history.push({
      action: "article_published",
      comment: `Published in Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
    });
    await article.save({ session });

    issue.articles.push(article._id);
    if (!issue.publishedDate) {
      issue.publishedDate = new Date();
    }
    await issue.save({ session });

    return {
      articleId: article._id,
      issueId: issue._id,
      status: article.status,
      publishedDate: article.publishedDate,
    };
  });

  return res
    .status(200)
    .json(new ApiResponse(200, published, "Article published successfully"));
});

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

  if (article.status !== ARTICLE_STATUS.ACCEPTED) {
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

  if (article.status !== ARTICLE_STATUS.ACCEPTED) {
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
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Error uploading proof copy");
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

  if (article.status === ARTICLE_STATUS.REJECTED) {
    throw new ApiError(400, "Article is already rejected");
  }

  if (!canTransition(article.status, ARTICLE_STATUS.REJECTED)) {
    throw new ApiError(400, "Cannot reject a published article");
  }

  // Update article status to rejected
  article.status = ARTICLE_STATUS.REJECTED;
  article.history.push({
    action: "rejected",
    date: new Date(),
    comment: message.trim(),
    editorId: req.user._id,
  });

  await article.save();

  // Send rejection email to author - get email from populated owner or from authors array
  const ownerUser = article.owner?.userId;
  const authorEmail = ownerUser?.email;
  const authorName = ownerUser?.name || "Author";

  if (authorEmail) {
    const emailSubject = `Your Article "${article.title}" Has Been Rejected`;
    const emailBody = articleRejectedEmail({
      authorName,
      articleTitle: article.title,
      message: message.trim(),
    });

    try {
      await sendingGeneralEmail({
        email: authorEmail,
        subject: emailSubject,
        htmlContent: emailBody,
      });
    } catch (err) {
      logger.error({ err }, "Failed to send rejection email");
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Article rejected successfully"));
});

export {
  createIssueController,
  getAllIssueIdsController,
  getAcceptedArticlesController,
  publishArticleToIssueController,
  getAcceptedArticlesDetailsController,
  uploadProofCopyController,
  rejectArticleController,
};
