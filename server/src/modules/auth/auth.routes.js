import express from "express";
import {
  loginUserController,
  logoutController,
  refreshAccessTokenController,
  registerUserController,
  resetPasswordController,
  forgotPasswordController,
  resetPasswordWithTokenController,
} from "./auth.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUserController);

router.post("/login", loginUserController);

router.post("/logout", verifyJWT, logoutController);

router.post("/refresh-token", refreshAccessTokenController);

router.post("/reset-password", verifyJWT, resetPasswordController);

// forgot-password (public): accepts { email }
router.post("/forgot-password", forgotPasswordController);

// reset password using token (public): accepts { userId, token, newPassword }
router.post("/reset-password/:token", resetPasswordWithTokenController);


// router.post("/forget-password", forgetPasswordController);


// router.get("/user-info", () => {
//   console.log("user-info");
// });

export default router;
