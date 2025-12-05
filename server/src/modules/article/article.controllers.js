import { Article } from "../../models/article.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { deleteFileIfExists } from "../../utils/fileDeleting.js";
import path from "path";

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

    return res
      .status(201)
      .json(new ApiResponse(201, {}, "Article submitted successfully"));
  } catch (error) {
    deleteArticleResources();
    throw new ApiError(500, "Server error while submitting article.");
  }
});

export { submitArticleController };
