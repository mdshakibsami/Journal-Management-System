import express from "express";

import {
  getAllArticlesController,
  getArticlesByIssueController,
  getLatestArticlesForHomeController,
  getLatestIssueController,
  getLatestIssuesForHomeController,
  getPublicSingleArticleController,
  getPublishedArticleByIssueController,
  getPublishedArticleDetailController,
  getPublishedArticlesController,
  getAllIssuesController,
} from "./article.public.controllers.js";
import {
  submitArticleController,
  updateArticleController,
} from "./article.author.controllers.js";
import {
  editReviewController,
  getArticleReviewersController,
  submitReviewController,
} from "./article.reviews.controllers.js";
import {
  getAssignedArticleDetailsController,
  getMyAssignedArticlesController,
  respondToReviewInvitationController,
} from "./article.invitations.controllers.js";
import {
  acceptArticleController,
  deleteArticleController,
  requestRevisionController,
} from "./article.editorial.controllers.js";
import {
  editorOrAdminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import uploadArticle from "../../middlewares/multer.article.js";
import { validate } from "../../middlewares/validate.js";
import { submitArticleSchema } from "../../validation/schemas.js";

const router = express.Router();

// ==================== PUBLIC ROUTES (No Authentication) ====================

router.get("/published", getPublishedArticlesController);

router.get("/published/:id", getPublishedArticleDetailController);

// Get all issues/volumes
router.get("/issues", getAllIssuesController);

// Get latest issue with articles
router.get("/issues/latest", getLatestIssueController);

// Get latest 3 issues for homepage
router.get("/home/issues", getLatestIssuesForHomeController);

// Get latest 4 articles for homepage
router.get("/home/articles", getLatestArticlesForHomeController);

// Get articles by specific volume and issue number
router.get("/issues/:volume/:number", getArticlesByIssueController);

// Get published article detail within a volume/issue
router.get(
  "/issues/:volume/:number/:articleId",
  getPublishedArticleByIssueController,
);

// ==================== PROTECTED ROUTES (Authentication Required) ====================

// User submits new article
router.post(
  "/submit",
  verifyJWT,
  uploadArticle.single("manuscript"),
  validate({ body: submitArticleSchema }),
  submitArticleController,
);

// Owner can edit when the status is submitted or revision_required
router.put(
  "/:id",
  verifyJWT,
  uploadArticle.single("manuscript"),
  updateArticleController,
);

// Get all articles by admin or editor
router.get(
  "/all",
  verifyJWT,
  editorOrAdminMiddleware,
  getAllArticlesController,
);

// Get single article details by admin or editor
router.get(
  "/all/:id",
  verifyJWT,
  editorOrAdminMiddleware,
  getPublicSingleArticleController,
);

// Delete single article by admin or editor
router.delete(
  "/:id",
  verifyJWT,
  editorOrAdminMiddleware,
  deleteArticleController,
);

// ==================== REVIEWERS/REVIEW ==========================================
// NOTE:
// Get all articles assigned to the logged-in reviewer (list view)
router.get("/my-reviews", verifyJWT, getMyAssignedArticlesController);

// Get detailed information of a specific assigned article
router.get(
  "/assigned-article-details/:id",
  verifyJWT,
  getAssignedArticleDetailsController,
);

// Accept or reject the reviewer invite
router.patch(
  "/:articleId/invitation-response",
  verifyJWT,
  respondToReviewInvitationController,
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
  acceptArticleController,
);

// Mark revision required by editor or admin
router.put(
  "/:id/revision-required",
  verifyJWT,
  editorOrAdminMiddleware,
  requestRevisionController,
);

export default router;
