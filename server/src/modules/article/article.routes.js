import express from "express";

import {
  submitArticleController,
  getAllArticlesController,
  updateArticleController,
  assignReviewersController,
  removeReviewerController,
  getArticleReviewersController,
  submitReviewController,
  editReviewController,
  acceptArticleController,
  getPublishedArticlesController,
  getPublishedArticleDetailController,
  getPublicSingleArticleController,
} from "./article.controllers.js";
import {
  adminMiddleware,
  editorOrAdminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import uploadArticle from "../../middlewares/multer.article.js";

const router = express.Router();

// ==================== PUBLIC ROUTES (No Authentication) ====================

router.get("/published", getPublishedArticlesController);

router.get("/published/:id", getPublishedArticleDetailController);

// ==============================================================================
// Get all articles (public listing with pagination)
router.get(
  "/all",
  verifyJWT,
  editorOrAdminMiddleware,
  getAllArticlesController
);

// Get single article details (public view)
router.get(
  "/all/:id",
  verifyJWT,
  editorOrAdminMiddleware,
  getPublicSingleArticleController
);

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

// ==================== REVIEWERS/REVIEW ==========================================

// Editor or Admin can assign reviewers to the article
router.post(
  "/:id/assign-reviewers",
  verifyJWT,
  adminMiddleware,
  assignReviewersController
);

// Delete a reviewer
router.delete(
  "/:id/reviewers/:reviewerId",
  verifyJWT,
  removeReviewerController
);

// Add a review by a reviewer
router.post("/:id/reviews", verifyJWT, submitReviewController);

// Edit a review by a reviewer
router.put("/:id/reviews", verifyJWT, editReviewController);

// Get all the reviews of a article
router.get("/:id/reviewers", verifyJWT, getArticleReviewersController);

// Mark accepted by editor or admin
router.put(
  "/:id/accept",
  verifyJWT,
  editorOrAdminMiddleware,
  acceptArticleController
);

// Admin only

export default router;
