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
} from "./auth.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUserController);

router.get("/verify/:token", verifyAccountController);

router.post("/login", loginUserController);

router.get("/me", verifyJWT, getMeController);

router.post("/logout", verifyJWT, logoutController);

router.post("/refresh-token", refreshAccessTokenController);

router.post("/reset-password", verifyJWT, resetPasswordController); // will be implemented in profile

// forgot-password (public): accepts { email }
router.post("/forgot-password", forgotPasswordController);

// reset password using token (public): accepts { token, newPassword }
router.post("/reset-password/:token", resetPasswordWithTokenController);

export default router;
