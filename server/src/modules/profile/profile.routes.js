import express from "express";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

import {
  deleteUserController,
  getUserProfileController,
  newEmailVerifyController,
  resetEmailWithTokenController,
  sendingChangeEmailController,
  updateUserProfileController,
  uploadAvatarController,
} from "./profile.controller.js";
import upload from "../../middlewares/multer.profile.js";

const router = express.Router();

// ========================== Completed =============================

// ---------------------- Account Management --------------------------
router.get("/me", verifyJWT, getUserProfileController);
router.put("/update", verifyJWT, updateUserProfileController);
router.delete("/me", verifyJWT, deleteUserController);

// --------------------- Avatar / Profile Image ----------------------
router.put(
  "/avatar",
  verifyJWT,
  upload.single("avatar"),
  uploadAvatarController
);
// ---------------------- Email Changing --------------------------
router.post("/change-email", verifyJWT, sendingChangeEmailController);
router.post(
  "/change-email-verify/:token",
  verifyJWT,
  resetEmailWithTokenController
);
router.post("/new-email-verify/:token", verifyJWT, newEmailVerifyController);

// ======================= Need to implement ==========================

// -------- Role Requests --------
// Get all role upgrade requests submitted by this user (reviewer/editor)
// router.get("/profile/role-requests", verifyJWT, getRoleRequestsController);

// Submit a new role upgrade request (reviewer/editor)
// router.post("/profile/role-requests", verifyJWT, requestRoleUpgradeController);

// -------- Author-specific --------
// Get all articles submitted by this author
// router.get("/profile/articles", verifyJWT, getUserArticlesController);

// Check submission status of all authored articles
// router.get("/profile/submissions/status", verifyJWT, getSubmissionStatusController);

// -------- Reviewer-specific --------
// Get all reviews assigned to this reviewer
// router.get("/profile/reviews", verifyJWT, getUserReviewsController);

export default router;
