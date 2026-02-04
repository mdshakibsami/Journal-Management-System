import express from "express";
import {
  adminMiddleware,
  editorOrAdminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import uploadArticle from "../../middlewares/multer.article.js";
import {
  assignReviewersController,
  createIssueController,
  deleteUserController,
  getAcceptedArticlesController,
  getAcceptedArticlesDetailsController,
  uploadProofCopyController,
  getAllIssueIdsController,
  getAllUsersController,
  getRecommendedReviewersController,
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
  publishArticleToIssueController,
  removeReviewerController,
  rejectArticleController,
} from "./admin.controllers.js";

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

// Create a new issue
router.post(
  "/create-issue",
  verifyJWT,
  editorOrAdminMiddleware,
  createIssueController,
);

// Get all the issues
router.get(
  "/all-issues",
  verifyJWT,
  editorOrAdminMiddleware,
  getAllIssueIdsController,
);

// Admin: Get all accepted articles (not published)
router.get(
  "/accepted",
  verifyJWT,
  editorOrAdminMiddleware,
  getAcceptedArticlesController,
);

// Get all the a specific accepted article details
router.get(
  "/accepted/:id",
  verifyJWT,
  editorOrAdminMiddleware,
  getAcceptedArticlesDetailsController,
);

// Upload proof copy for accepted article
router.post(
  "/accepted/:id/proof-copy",
  verifyJWT,
  editorOrAdminMiddleware,
  uploadArticle.single("proofCopy"),
  uploadProofCopyController,
);

// ========================= Role Requests ============================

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

// Admin: Publish an accepted article
router.put(
  "/:id/publish",
  verifyJWT,
  adminMiddleware,
  publishArticleToIssueController,
);

// Admin/Editor: Reject an article
router.put(
  "/:id/reject",
  verifyJWT,
  editorOrAdminMiddleware,
  rejectArticleController,
);

export default router;
