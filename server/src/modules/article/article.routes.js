import express from "express";
import { verifyJWT } from "../../middlewares/authMiddleware.js";
import {
  createArticleController,
//   getMyArticlesController,
//   getSingleArticleController,
//   updateArticleMetadataController,
//   uploadArticleFileController,
//   finalSubmitArticleController,
//   withdrawArticleController,
//   uploadRevisionController,
//   getAllVersionsController,
//   getSingleVersionController,
//   editorGetPendingArticlesController,
//   editorAssignReviewersController,
//   editorChangeStatusController,
//   editorFinalDecisionController,
//   editorListReviewersController,
//   reviewerGetAssignmentsController,
//   reviewerGetArticleForReviewController,
//   reviewerSubmitReviewController,
//   reviewerConflictController,
//   publishArticleController,
//   getPublishedArticlesController,
//   getPublishedSingleArticleController,
//   publicSearchArticlesController,
//   getArticleMetadataController,
//   uploadMainManuscriptController,
//   uploadSupplementaryFilesController,
//   deleteArticleFileController,
//   downloadArticleFileController,
//   adminGetAllArticlesController,
//   adminDeleteArticleController,
} from "./article.controllers.js";

const router = express.Router();

/* ------------------------------------------------------------------
  AUTHOR ROUTES – submission and profile
-------------------------------------------------------------------*/

// // Submit a new article (title, abstract, keywords, coauthors, etc.)
// router.post("/articles", verifyJWT, createArticleController);

// // Get all articles submitted by current author
// router.get("/articles/my", verifyJWT, getMyArticlesController);

// // Get single article owned by the author
// router.get("/articles/:articleId", verifyJWT, getSingleArticleController);

// // Update article metadata (only before submitting to editor)
// router.put("/articles/:articleId", verifyJWT, updateArticleMetadataController);

// // Upload files for the article (PDF, DOCX, images)
// router.post(
//   "/articles/:articleId/upload",
//   verifyJWT,
//   uploadArticleFileController
// );

// // Final submit the article → locks editing
// router.post(
//   "/articles/:articleId/submit",
//   verifyJWT,
//   finalSubmitArticleController
// );

// // Withdraw article from review or submission
// router.post(
//   "/articles/:articleId/withdraw",
//   verifyJWT,
//   withdrawArticleController
// );

















// /* ------------------------------------------------------------------
//   VERSIONING ROUTES – for revisions/resubmissions
// -------------------------------------------------------------------*/

// // Upload a revised manuscript version
// router.post(
//   "/articles/:articleId/versions",
//   verifyJWT,
//   uploadRevisionController
// );

// // Get all versions of an article
// router.get(
//   "/articles/:articleId/versions",
//   verifyJWT,
//   getAllVersionsController
// );

// // Get specific version details
// router.get(
//   "/articles/:articleId/versions/:versionId",
//   verifyJWT,
//   getSingleVersionController
// );

// /* ------------------------------------------------------------------
//   EDITOR ROUTES – assigning reviewers, decisions
// -------------------------------------------------------------------*/

// // Get articles waiting for editor action (pending)
// router.get(
//   "/editor/articles/pending",
//   verifyJWT,
//   editorGetPendingArticlesController
// );

// // Assign reviewers to an article
// router.post(
//   "/editor/articles/:articleId/assign-reviewers",
//   verifyJWT,
//   editorAssignReviewersController
// );

// // Editor changes status (under-review, rejected, accepted, etc.)
// router.post(
//   "/editor/articles/:articleId/change-status",
//   verifyJWT,
//   editorChangeStatusController
// );

// // Final editorial decision on article
// router.post(
//   "/editor/articles/:articleId/decision",
//   verifyJWT,
//   editorFinalDecisionController
// );

// // List reviewers assigned to a specific article
// router.get(
//   "/editor/articles/:articleId/reviewers",
//   verifyJWT,
//   editorListReviewersController
// );

// /* ------------------------------------------------------------------
//   REVIEWER ROUTES – review workflow
// -------------------------------------------------------------------*/

// // Reviewer gets all assigned articles
// router.get(
//   "/reviewer/review-assignments",
//   verifyJWT,
//   reviewerGetAssignmentsController
// );

// // Reviewer downloads article for review
// router.get(
//   "/reviewer/articles/:articleId/review",
//   verifyJWT,
//   reviewerGetArticleForReviewController
// );

// // Reviewer submits comments + recommendation
// router.post(
//   "/reviewer/articles/:articleId/review",
//   verifyJWT,
//   reviewerSubmitReviewController
// );

// // Reviewer declares conflict of interest
// router.post(
//   "/reviewer/articles/:articleId/conflict",
//   verifyJWT,
//   reviewerConflictController
// );

// /* ------------------------------------------------------------------
//   PUBLISHING ROUTES
// -------------------------------------------------------------------*/

// // Publish accepted article (only editor/admin)
// router.post(
//   "/articles/:articleId/publish",
//   verifyJWT,
//   publishArticleController
// );

// // Public route → list of all published articles
// router.get("/articles/published", getPublishedArticlesController);

// // Public route → specific published article
// router.get(
//   "/articles/published/:articleId",
//   getPublishedSingleArticleController
// );

// /* ------------------------------------------------------------------
//   PUBLIC SEARCH ROUTES
// -------------------------------------------------------------------*/

// // Search all published articles (title, keywords, authors)
// router.get("/articles", publicSearchArticlesController);

// // Get public metadata of any published article
// router.get("/articles/:articleId/metadata", getArticleMetadataController);

// /* ------------------------------------------------------------------
//   FILE ROUTES (MAIN, SUPP, DOWNLOAD, DELETE)
// -------------------------------------------------------------------*/

// // Upload main manuscript (PDF/DOCX)
// router.post(
//   "/articles/:articleId/files/main",
//   verifyJWT,
//   uploadMainManuscriptController
// );

// // Upload supplementary materials
// router.post(
//   "/articles/:articleId/files/supplementary",
//   verifyJWT,
//   uploadSupplementaryFilesController
// );

// // Delete a file
// router.delete(
//   "/articles/:articleId/files/:fileId",
//   verifyJWT,
//   deleteArticleFileController
// );

// // Download any article file
// router.get(
//   "/articles/:articleId/files/:fileId",
//   verifyJWT,
//   downloadArticleFileController
// );

// /* ------------------------------------------------------------------
//  ADMIN ROUTES
// -------------------------------------------------------------------*/

// // Admin: list all articles
// router.get("/admin/articles", verifyJWT, adminGetAllArticlesController);

// // Admin: hard delete article
// router.delete(
//   "/admin/articles/:articleId",
//   verifyJWT,
//   adminDeleteArticleController
// );

export default router;
