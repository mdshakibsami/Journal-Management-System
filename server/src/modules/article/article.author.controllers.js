import { Article } from "../../models/article.model.js";
import { ARTICLE_STATUS } from "../../constants/articleStatus.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { uploadFileToCloudinary } from "../../cloudinary/index.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import {
  deleteOwnedArticle,
  updateOwnedArticle,
} from "./article.services.js";

const submitArticleController = asyncHandler(async (req, res) => {
  const { title, abstract, keywords, authors } = req.body;
  const userId = req.user._id;

  if (!title || !abstract || !keywords || !authors) {
    throw new ApiError(400, "All fields are required.");
  }

  if (!req.file) {
    throw new ApiError(400, "Manuscript PDF is required.");
  }

  let parsedAuthors;
  try {
    parsedAuthors = JSON.parse(authors);
  } catch {
    throw new ApiError(400, "Invalid authors format (must be JSON array).");
  }
  if (!Array.isArray(parsedAuthors) || parsedAuthors.length === 0) {
    throw new ApiError(400, "At least one author is required.");
  }

  const parsedKeywords = keywords
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);

  let manuscriptUrl = null;
  try {
    const uploadResult = await uploadFileToCloudinary(
      req.file,
      "JMS/articles/manuscripts",
      "raw",
    );
    manuscriptUrl = uploadResult.url;

    const createdArticle = await Article.create({
      title,
      abstract,
      keywords: parsedKeywords,
      manuscriptFile: manuscriptUrl,
      authors: parsedAuthors,
      owner: { userId },
      status: ARTICLE_STATUS.SUBMITTED,
      version: 1,
      history: [
        {
          action: "Article submitted",
          comment: "Initial submission by author",
          editorId: null,
          date: new Date(),
        },
      ],
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        {
          _id: createdArticle._id,
          title: createdArticle.title,
          status: createdArticle.status,
          version: createdArticle.version,
          createdAt: createdArticle.createdAt,
          updatedAt: createdArticle.updatedAt,
        },
        "Article submitted successfully",
      ),
    );
  } catch (error) {
    if (manuscriptUrl) {
      await deleteFileIfExists(manuscriptUrl, "raw");
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Server error while submitting article");
  }
});

const updateArticleController = asyncHandler(async (req, res) => {
  const updated = await updateOwnedArticle({
    articleId: req.params.id,
    userId: req.user._id,
    body: req.body,
    file: req.file,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, updated, "Article updated successfully"));
});

const deleteOwnedArticleController = asyncHandler(async (req, res) => {
  const result = await deleteOwnedArticle({
    articleId: req.params.id,
    userId: req.user._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Article deleted successfully"));
});

export {
  submitArticleController,
  updateArticleController,
  deleteOwnedArticleController,
};
