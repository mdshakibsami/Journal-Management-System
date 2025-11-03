import express from "express";
import { verifyJWT } from "../../middlewares/authMiddleware.js";
import {
  getUserProfileController,
  verifyEmailController,
  verifyEmailSendController,
} from "./profile.controller.js";

const router = express.Router();

router.get("/me", verifyJWT, getUserProfileController);
// router.post("/complete", verifyJWT,completeUserProfileController);
router.get("/verify-email-send", verifyJWT, verifyEmailSendController);
router.get("/verify/:token", verifyJWT, verifyEmailController);

export default router;
