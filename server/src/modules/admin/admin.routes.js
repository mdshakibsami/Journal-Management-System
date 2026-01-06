import express from "express";
import {
  adminMiddleware,
  editorOrAdminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import {
  createIssueController,
  getAcceptedArticlesController,
  getAllIssueIdsController,
  getAllUsersController,
  publishArticleToIssueController,
} from "./admin.controllers.js";

const router = express.Router();

// Create a new issue
router.post("/create-issue", verifyJWT, adminMiddleware, createIssueController);

// Get all the issues
router.get("/all-issues", verifyJWT, adminMiddleware, getAllIssueIdsController);

// Get all the users
router.get("/all-users", verifyJWT, editorOrAdminMiddleware, getAllUsersController);

// Admin: Get all accepted articles (not published)
router.get(
  "/accepted",
  verifyJWT,
  adminMiddleware,
  getAcceptedArticlesController
);

// Admin: Publish an accepted article
router.put(
  "/:id/publish",
  verifyJWT,
  adminMiddleware,
  publishArticleToIssueController
);

export default router;
