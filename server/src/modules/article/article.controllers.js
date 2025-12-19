import mongoose from "mongoose";
import { Article } from "../../models/article.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import path from "path";

// ==================== PUBLIC CONTROLLERS ====================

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

// ==================== PRIVATE CONTROLLERS ==========================================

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

export {
  submitArticleController,
  getAllArticlesController,
  getPublicSingleArticleController,
  updateArticleController,
};
