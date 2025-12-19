import express from "express";

import { submitArticleController, getAllArticlesController, getPublicSingleArticleController, updateArticleController } from "./article.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";
import uploadArticle from "../../middlewares/multer.article.js";

const router = express.Router();

// ==================== PUBLIC ROUTES (No Authentication) ====================

// Get all articles (public listing with pagination)
router.get("/all", getAllArticlesController);

// Get single article details (public view)
router.get("/all/:id", getPublicSingleArticleController);

// ==================== PROTECTED ROUTES (Authentication Required) ====================

// USER submits new article
router.post(
  "/submit",
  verifyJWT,
  uploadArticle.fields([
    { name: "manuscript", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  submitArticleController
);

// Owner can edit when the status is submitted or revision_required
router.put(
  "/:id",
  verifyJWT,
  uploadArticle.fields([
    { name: "manuscript", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  updateArticleController
);




// -------------------------------------------------------------------------------

// // 🔵 ADMIN assigns an editor to manage this article
// router.put("/:articleId/assign-editor", assignEditorController);
// // Sets article.assignedEditor = editorId
// // Updates status → editor_assigned


// // 🔵 EDITOR sends article to reviewers
// router.post("/:articleId/send-for-review", sendForReviewController);
// // Creates Review documents
// // Pushes review IDs to article.reviews[]
// // Sets status → under_review

// // 🔵 AUTHOR submits revised manuscript
// router.put("/:articleId/revision", uploadRevisionController);
// // Uploads updated file
// // Increments article.version
// // Sets status → revised

// // 🔵 EDITOR accepts article after review or revision
// router.put("/:articleId/accept", acceptArticleController);
// // Status → accepted

// // 🔵 EDITOR rejects article
// router.put("/:articleId/reject", rejectArticleController);
// // Status → rejected

// // 🔵 ADMIN publishes article inside an issue
// router.put("/:articleId/publish", publishArticleController);
// // Sets article.issue = issueId
// // Status → published

// // 🔵 List all articles (filter by status?)
// router.get("/", listArticlesController);

export default router;
