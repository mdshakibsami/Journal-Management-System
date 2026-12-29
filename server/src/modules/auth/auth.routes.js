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
import {
  forgotPasswordLimiter,
  loginLimiter,
  registerLimiter,
} from "../../middlewares/rateLimiters.js";
import { validate } from "../../middlewares/validate.js";
import {
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
  resetPasswordWithTokenSchema,
  tokenParamsSchema,
} from "../../validation/schemas.js";

const router = express.Router();

router.post(
  "/register",
  registerLimiter,
  validate({ body: registerSchema }),
  captchaMiddleware,
  registerUserController,
);

router.get(
  "/verify/:token",
  validate({ params: tokenParamsSchema }),
  verifyAccountController,
);

router.post(
  "/login",
  loginLimiter,
  validate({ body: loginSchema }),
  captchaMiddleware,
  loginUserController,
);

router.get("/me", verifyJWT, getMeController);

router.post("/logout", verifyJWT, logoutController);

router.post(
  "/refresh-token",
  validate({ body: refreshTokenSchema }),
  refreshAccessTokenController,
);

router.post(
  "/reset-password",
  verifyJWT,
  validate({ body: resetPasswordSchema }),
  resetPasswordController,
);

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate({ body: forgotPasswordSchema }),
  captchaMiddleware,
  forgotPasswordController,
);

router.post(
  "/reset-password/:token",
  validate({
    params: tokenParamsSchema,
    body: resetPasswordWithTokenSchema,
  }),
  resetPasswordWithTokenController,
);

// Temporary endpoint to verify SMTP connectivity from deployed server
router.get("/smtp-verify", smtpVerifyController);

export default router;
