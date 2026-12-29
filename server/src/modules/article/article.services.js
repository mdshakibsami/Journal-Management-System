import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { Issue } from "../../models/issue.model.js";
import { Review } from "../../models/review.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadFileToCloudinary } from "../../cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import { articleRevisedReviewerEmail } from "../../utils/emailTemplates/index.js";
import { runInTransaction } from "../../utils/transaction.js";
import {
  ALLOWED_EDIT_STATUSES,
  ALLOWED_OWNER_DELETE_STATUSES,
  ARTICLE_STATUS,
  canTransition,
  isArticleStatus,
} from "../../constants/articleStatus.js";


/**
 * Update an author-owned article and apply the revision-to-revised transition.
 * @param {{articleId: string, userId: string, body?: object, file?: object}} input
 * @returns {Promise<object>} Updated article summary.
 * @throws {ApiError} 400 invalid ID/status/body, 403 not owner, 404 missing, 500 upload/save failure.
 */
export const updateOwnedArticle = async ({
  articleId,
  userId,
  body = {},
  file,
}) => {
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID.");
  }

  const article = await Article.findById(articleId).populate(
    "assignedReviewers.userId",
    "name email",
  );
  if (!article) throw new ApiError(404, "Article not found.");

  if (article.owner.userId.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not allowed to update this article.");
  }

  if (!isArticleStatus(article.status, ALLOWED_EDIT_STATUSES)) {
    throw new ApiError(
      400,
      `Article cannot be updated in '${article.status}' status.`,
    );
  }

  const { title, abstract, keywords, authors } = body;
  let uploadedManuscriptUrl = null;
  let oldManuscriptUrl = null;
  let saved = false;

  try {
    if (title) article.title = title;
    if (abstract) article.abstract = abstract;

    if (keywords) {
      article.keywords = keywords.split(",").map((k) => k.trim());
    }

    if (authors) {
      let parsedAuthors;
      try {
        parsedAuthors = JSON.parse(authors);
      } catch {
        throw new ApiError(400, "Invalid authors format (must be JSON array).");
      }
      article.authors = parsedAuthors;
    }

    if (file) {
      const uploadResult = await uploadFileToCloudinary(
        file,
        "JMS/articles/manuscripts",
        "raw",
      );
      uploadedManuscriptUrl = uploadResult.url;
      oldManuscriptUrl = article.manuscriptFile;
      article.manuscriptFile = uploadedManuscriptUrl;
      article.version += 1;
    }

    const wasRevisionRequired = article.status === ARTICLE_STATUS.REVISION_REQUIRED;
    if (canTransition(article.status, ARTICLE_STATUS.REVISED)) {
      article.status = ARTICLE_STATUS.REVISED;
    }

    article.history.push({
      action: "Article updated",
      comment: "Article updated by author",
      editorId: null,
      date: new Date(),
    });

    await article.save();
    saved = true;

    if (oldManuscriptUrl && oldManuscriptUrl !== uploadedManuscriptUrl) {
      await deleteFileIfExists(oldManuscriptUrl, "raw");
    }

    if (wasRevisionRequired && article.assignedReviewers?.length > 0) {
      const acceptedReviewers = article.assignedReviewers.filter(
        (reviewer) => reviewer.invitationResponse === "accepted",
      );

      for (const reviewer of acceptedReviewers) {
        const reviewerUser = reviewer.userId;
        if (reviewerUser?.email) {
          sendingGeneralEmail({
            email: reviewerUser.email,
            subject: `Article Revised: "${article.title}" - Please Review Again`,
            htmlContent: articleRevisedReviewerEmail({
              reviewerName: reviewerUser.name,
              articleTitle: article.title,
              version: article.version,
            }),
          }).catch(() => {});
        }
      }
    }

    return {
      _id: article._id,
      title: article.title,
      status: article.status,
      version: article.version,
      updatedAt: article.updatedAt,
    };
  } catch (error) {
    if (!saved && uploadedManuscriptUrl) {
      await deleteFileIfExists(uploadedManuscriptUrl, "raw");
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Server error while updating article");
  }
};

const getArticleFileUrls = (article) =>
  [article.manuscriptFile, article.proofCopyFile].filter(Boolean);

const deleteArticleDocumentsInSession = async (article, session) => {
  await Review.deleteMany({ articleId: article._id }).session(session);
  if (article.issue) {
    await Issue.updateOne(
      { _id: article.issue },
      { $pull: { articles: article._id } },
    ).session(session);
  }
  await Article.deleteOne({ _id: article._id }).session(session);
};

/**
 * Best-effort deletion of uploaded files with resource type inferred from URL.
 * @param {string[]} fileUrls File URLs or local paths.
 * @returns {Promise<void>}
 */
export const deleteFilesBestEffort = async (fileUrls) => {
  for (const url of fileUrls) {
    const resourceType = /\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(url)
      ? "image"
      : "raw";
    await deleteFileIfExists(url, resourceType);
  }
};

/**
 * Delete an author-owned article only while it is in submitted status.
 * @param {{articleId: string, userId: string}} input
 * @returns {Promise<{articleId: string}>}
 * @throws {ApiError} 400 invalid ID/status, 403 not owner, 404 missing.
 */
export const deleteOwnedArticle = async ({ articleId, userId }) => {
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID.");
  }

  let fileUrls = [];
  await runInTransaction(async (session) => {
    const article = await Article.findById(articleId).session(session);
    if (!article) throw new ApiError(404, "Article not found.");

    if (article.owner.userId.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not allowed to delete this article.");
    }

    if (!isArticleStatus(article.status, ALLOWED_OWNER_DELETE_STATUSES)) {
      throw new ApiError(
        400,
        "Articles can only be deleted while their status is submitted.",
      );
    }

    fileUrls = getArticleFileUrls(article);
    await deleteArticleDocumentsInSession(article, session);
  });

  await deleteFilesBestEffort(fileUrls);
  return { articleId };
};

/**
 * Delete any article as an editor/admin and clean related references/files.
 * @param {string} articleId
 * @returns {Promise<{articleId: string}>}
 * @throws {ApiError} 400 invalid ID, 404 missing.
 */
export const deleteArticleAsEditor = async (articleId) => {
  if (!mongoose.Types.ObjectId.isValid(articleId)) {
    throw new ApiError(400, "Invalid article ID");
  }

  let fileUrls = [];
  await runInTransaction(async (session) => {
    const article = await Article.findById(articleId).session(session);
    if (!article) throw new ApiError(404, "Article not found");

    fileUrls = getArticleFileUrls(article);
    await deleteArticleDocumentsInSession(article, session);
  });

  await deleteFilesBestEffort(fileUrls);
  return { articleId };
};

/**
 * Delete all articles owned by a user inside an existing transaction session.
 * @param {string} userId
 * @param {import("mongoose").ClientSession} session
 * @returns {Promise<string[]>} File paths to delete after the transaction commits.
 */
export const deleteArticlesOwnedByUserInSession = async (userId, session) => {
  const articles = await Article.find({ "owner.userId": userId }).session(
    session,
  );
  let fileUrls = [];

  for (const article of articles) {
    fileUrls = fileUrls.concat(getArticleFileUrls(article));
    await Review.deleteMany({ articleId: article._id }).session(session);
    if (article.issue) {
      await Issue.updateOne(
        { _id: article.issue },
        { $pull: { articles: article._id } },
      ).session(session);
    }
  }

  if (articles.length > 0) {
    await Article.deleteMany({ "owner.userId": userId }).session(session);
  }

  return fileUrls;
};
