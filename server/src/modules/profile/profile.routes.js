import express from "express";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

import {
  getEditorReviewsController,
  getMyArticlesController,
  getSingleArticleController,
  getUserProfileController,
  newEmailVerifyController,
  requestRoleController,
  resetEmailWithTokenController,
  sendingChangeEmailController,
  updateUserProfileController,
  uploadAvatarController,
  getPublicStaffInfoController,
  getPublicStatisticsController,
} from "./profile.controllers.js";
import upload from "../../middlewares/multer.profile.js";
import uploadArticle from "../../middlewares/multer.article.js";
import {
  deleteOwnedArticleController,
  updateArticleController,
} from "../article/article.author.controllers.js";

const router = express.Router();

// ==================== PUBLIC ROUTES (No Authentication) ====================
// Get admin and editors information (name, organization, profileImage only)
router.get("/public/staff", getPublicStaffInfoController);

// Get journal statistics (publishedArticles, totalVolumes, totalReviewers, totalUsers)
router.get("/public/statistics", getPublicStatisticsController);

// ------------------------- Article ----------------------------------

// Get all articles submitted by this author
router.get("/articles", verifyJWT, getMyArticlesController);

// Get single article with full details of logged in user
router.get("/articles/:id", verifyJWT, getSingleArticleController);

// ---------------------- Article Management --------------------------

router.put(
  "/articles/:id",
  verifyJWT,
  uploadArticle.single("manuscript"),
  updateArticleController
);

router.delete("/articles/:id", verifyJWT, deleteOwnedArticleController);

// ---------------------- Account Management --------------------------
router.get("/me", verifyJWT, getUserProfileController);
router.put("/update", verifyJWT, updateUserProfileController);
// --------------------- Avatar / Profile Image ----------------------
router.put(
  "/avatar",
  verifyJWT,
  upload.single("avatar"),
  uploadAvatarController
);

// ======================= Role Request and Review ==========================

// Logged-in user requests a role
router.post("/request-role", verifyJWT, requestRoleController);
// Get my review
router.get("/reviews/my", verifyJWT, getEditorReviewsController);



// NOTE: ---------------------- Email Changing --------------------------
router.post("/change-email", verifyJWT, sendingChangeEmailController);

router.post(
  "/change-email-verify/:token",
  verifyJWT,
  resetEmailWithTokenController
);

router.post("/new-email-verify/:token", verifyJWT, newEmailVerifyController);

export default router;
