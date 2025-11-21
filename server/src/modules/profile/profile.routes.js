import express from "express";
import { verifyJWT } from "../../middlewares/authMiddleware.js";
import {
  deleteUserController,
  getUserProfileController,
  updateUserProfileController,
  verifyEmailController,
  verifyEmailSendController,
} from "./profile.controller.js";

const router = express.Router();

// ========================== Completed =============================

// ------------------------- Basic Route ------------------------------
router.get("/me", verifyJWT, getUserProfileController);
router.put("/update", verifyJWT, updateUserProfileController);

// ---------------------- Email Verification --------------------------
router.get("/verify-email-send", verifyJWT, verifyEmailSendController);
router.get("/verify/:token", verifyJWT, verifyEmailController);

// ---------------------- Account Management --------------------------
router.delete("/me", verifyJWT, deleteUserController);





// ======================= Need to implement ==========================

// ------------------------------ User Profile -------------------------------------------------

// -------- Password & Email --------

// Update the logged-in user's email (will trigger email re-verification)
// router.put("/profile/email", verifyJWT, updateEmailController);

// -------- Avatar / Profile Image --------
// Upload or update the user's profile image/avatar
// router.post("/profile/avatar", verifyJWT, uploadAvatarController);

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
