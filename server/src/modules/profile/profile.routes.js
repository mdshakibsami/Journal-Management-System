import express from "express";
import {
  adminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";

import {
  deleteUserController,
  getEditorReviewsController,
  getMyArticlesController,
  getSingleArticleController,
  getUserProfileController,
  getUsersWithPendingRoleRequestsController,
  handleRoleRequestController,
  newEmailVerifyController,
  requestRoleController,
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

// ------------------------- Article ----------------------------------

// Get all articles submitted by this author
router.get("/articles", verifyJWT, getMyArticlesController);

// Get single article with full details of logged in user
router.get("/articles/:id", verifyJWT, getSingleArticleController);

// ======================= Role/Admin ==========================

// Logged-in user requests a role
router.post("/request-role", verifyJWT, requestRoleController);

// Admin fetches all role requests of a user
router.get(
  "/pending-role-requests",
  verifyJWT,
  adminMiddleware,
  getUsersWithPendingRoleRequestsController
);

// Admin approves/rejects and deletes a role request
router.patch(
  "/role-request/:userId/:requestIndex",
  verifyJWT,
  adminMiddleware,
  handleRoleRequestController
);

// ===================== Reviewer-specific =====================
router.get(
  "/reviews/my",
  verifyJWT, // ensures req.user
  getEditorReviewsController
);

export default router;
