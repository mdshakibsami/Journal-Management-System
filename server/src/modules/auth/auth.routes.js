import express from "express";
import {
  loginUserController,
  logoutController,
  refreshAccessTokenController,
  registerUserController,
  resetPasswordController,
  forgotPasswordController,
  resetPasswordWithTokenController,
  verifyAccountController,
  getMeController,
  smtpVerifyController,
} from "./auth.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";
import { captchaMiddleware } from "../../middlewares/captchaMiddleware.js";

const router = express.Router();

router.post("/register", captchaMiddleware, registerUserController);

router.get("/verify/:token", verifyAccountController);

router.post("/login",captchaMiddleware,loginUserController);

router.get("/me", verifyJWT, getMeController);

router.post("/logout", verifyJWT, logoutController);

router.post("/refresh-token", refreshAccessTokenController);

router.post("/reset-password", verifyJWT, resetPasswordController);

// forgot-password (public): accepts { email }
router.post("/forgot-password", forgotPasswordController);

// reset password using token (public): accepts { token, newPassword }
router.post("/reset-password/:token", resetPasswordWithTokenController);

// Temporary endpoint to verify SMTP connectivity from deployed server
router.get("/smtp-verify", smtpVerifyController);

export default router;
