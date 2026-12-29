import { Article } from "../../models/article.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import sendingGeneralEmail from "../../utils/sendingGeneralEmail.js";
import {
  articleAcceptedEmail,
  articleRevisionRequestedEmail,
  publicationContractEmail,
} from "../../utils/emailTemplates/index.js";
import { deleteArticleAsEditor } from "./article.services.js";
import {
  ARTICLE_STATUS,
  canTransition,
} from "../../constants/articleStatus.js";


const acceptArticleController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const currentUser = req.user;

  const article = await Article.findById(articleId).populate("owner.userId");
  if (!article) throw new ApiError(404, "Article not found");
  if (article.status === ARTICLE_STATUS.ACCEPTED) {
    throw new ApiError(400, "This is already accepted by the editor");
  }
  if (!canTransition(article.status, ARTICLE_STATUS.ACCEPTED)) {
    throw new ApiError(400, `Article cannot be accepted in '${article.status}' status`);
  }

  article.status = ARTICLE_STATUS.ACCEPTED;
  article.acceptedBy = currentUser._id;
  article.acceptedAt = new Date();
  article.history.push({
    action: "accepted",
    comment: `Article accepted by ${currentUser.name}`,
    editorId: currentUser._id,
  });

  await article.save();

  const author = article.owner.userId;
  if (author?.email) {
    const deadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    sendingGeneralEmail({
      email: author.email,
      subject: `Congratulations! Your Article Has Been Accepted: ${article.title}`,
      htmlContent: articleAcceptedEmail({
        authorName: author.name,
        articleTitle: article.title,
      }),
    }).catch(() => {});

    sendingGeneralEmail({
      email: author.email,
      subject: `Publication Contract for: ${article.title}`,
      htmlContent: publicationContractEmail({
        authorName: author.name,
        articleTitle: article.title,
        authorNames: article.authors.map((a) => a.name).join(", "),
        deadline,
      }),
    }).catch(() => {});
  }

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Article accepted successfully"));
});

const requestRevisionController = asyncHandler(async (req, res) => {
  const articleId = req.params.id;
  const { message, revisionType } = req.body;
  const currentUser = req.user;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Message to author is required");
  }

  const validRevisionTypes = ["minor_revision", "major_revision"];
  const finalRevisionType = validRevisionTypes.includes(revisionType)
    ? revisionType
    : "minor_revision";

  const article = await Article.findById(articleId).populate("owner.userId");
  if (!article) throw new ApiError(404, "Article not found");
  if (!canTransition(article.status, ARTICLE_STATUS.REVISION_REQUIRED)) {
    throw new ApiError(
      400,
      `Revision cannot be requested in '${article.status}' status`,
    );
  }

  article.status = ARTICLE_STATUS.REVISION_REQUIRED;
  article.history.push({
    action: finalRevisionType,
    comment: message.trim(),
    editorId: currentUser._id,
  });
  article.editorCommentsToAuthor.push({
    comment: message.trim(),
    revisionType: finalRevisionType,
    date: new Date(),
    editorId: currentUser._id,
  });

  await article.save();

  const author = article.owner.userId;
  if (author?.email) {
    sendingGeneralEmail({
      email: author.email,
      subject: `Revision Required: ${article.title}`,
      htmlContent: articleRevisionRequestedEmail({
        authorName: author.name,
        articleTitle: article.title,
        message: message.trim(),
      }),
    }).catch(() => {});
  }

  return res
    .status(200)
    .json(new ApiResponse(200, article, "Revision requested successfully"));
});

const deleteArticleController = asyncHandler(async (req, res) => {
  const result = await deleteArticleAsEditor(req.params.id);
  return res
    .status(200)
    .json(new ApiResponse(200, result, "Article deleted successfully"));
});

export {
  acceptArticleController,
  requestRevisionController,
  deleteArticleController,
};
