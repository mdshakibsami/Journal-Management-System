import express from "express";
import {
  adminMiddleware,
  editorOrAdminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import uploadArticle from "../../middlewares/multer.article.js";
import { validate } from "../../middlewares/validate.js";
import {
  createIssueSchema,
  idParamsSchema,
  publishArticleSchema,
} from "../../validation/schemas.js";
import {
  assignReviewersController,
  getRecommendedReviewersController,
  removeReviewerController,
} from "./admin.reviewers.controllers.js";
import {
  getAllUsersController,
  deleteUserController,
} from "./admin.users.controllers.js";
import {
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
} from "./admin.roles.controllers.js";
import {
  createIssueController,
  getAllIssueIdsController,
  getAcceptedArticlesController,
  getAcceptedArticlesDetailsController,
  uploadProofCopyController,
  publishArticleToIssueController,
  rejectArticleController,
} from "./admin.production.controllers.js";

const router = express.Router();

// ================== Admin and Editor ============================
// Get all the users
router.get(
  "/all-users",
  verifyJWT,
  editorOrAdminMiddleware,
  getAllUsersController,
);

router.delete("/user/:id", verifyJWT, adminMiddleware, deleteUserController);

// Get recommended reviewers for an article based on expertise matching keywords
router.get(
  "/recommended-reviewers/:articleId",
  verifyJWT,
  editorOrAdminMiddleware,
  getRecommendedReviewersController,
);

// ========================= Assigning and deleting reviwer ===============
// Editor or Admin can assign reviewers to the article
router.post(
  "/:id/assign-reviewers",
  verifyJWT,
  editorOrAdminMiddleware,
  assignReviewersController,
);

// Delete a reviewer
router.delete(
  "/:id/reviewers/:reviewerId",
  verifyJWT,
  editorOrAdminMiddleware,
  removeReviewerController,
);

// ================== Admin ============================

// Admin fetches all role requests of a user
router.get(
  "/pending-role-requests",
  verifyJWT,
  adminMiddleware,
  getUsersWithPendingRoleRequestsController,
);

// Admin approves/rejects a role request
router.patch(
  "/role-request/:userId",
  verifyJWT,
  adminMiddleware,
  handleRoleRequestController,
);

// Create a new issue
router.post(
  "/create-issue",
  verifyJWT,
  adminMiddleware,
  validate({ body: createIssueSchema }),
  createIssueController,
);

// Get all the issues
router.get("/all-issues", verifyJWT, adminMiddleware, getAllIssueIdsController);

// NOTE:
// Admin: Get all accepted articles (not published)
router.get(
  "/accepted",
  verifyJWT,
  adminMiddleware,
  getAcceptedArticlesController,
);

// Get all the a specific article details
router.get(
  "/accepted/:id",
  verifyJWT,
  adminMiddleware,
  getAcceptedArticlesDetailsController,
);

// Upload proof copy for accepted article
router.post(
  "/accepted/:id/proof-copy",
  verifyJWT,
  adminMiddleware,
  uploadArticle.single("proofCopy"),
  uploadProofCopyController,
);

// Admin: Publish an accepted article
router.put(
  "/:id/publish",
  verifyJWT,
  adminMiddleware,
  validate({ params: idParamsSchema, body: publishArticleSchema }),
  publishArticleToIssueController,
);

// Editor/Admin: Reject an article with a message to the author
router.put(
  "/:id/reject",
  verifyJWT,
  editorOrAdminMiddleware,
  rejectArticleController,
);

export default router;
