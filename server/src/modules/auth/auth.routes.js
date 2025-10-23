import express from "express";
import {
  loginUserController,
  logoutController,
  refreshAccessTokenController,
  registerUserController,
} from "./auth.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUserController);

router.post("/login", loginUserController);

router.post("/logout", verifyJWT, logoutController);

router.post("/refresh-token", refreshAccessTokenController);

// router.post("/forget-password", () => {
//   console.log("forget-password");
// });
// router.post("/reset-password", () => {
//   console.log("reset-password");
// });

// router.get("/user-info", () => {
//   console.log("user-info");
// });

export default router;
