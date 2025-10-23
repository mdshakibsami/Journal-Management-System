import express from "express";
import {
  loginUserController,
  logoutController,
  registerUserController,
} from "./auth.controllers.js";
import { verifyJWT } from "../../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUserController);

router.post("/login", loginUserController);

router.post("/logout", verifyJWT, logoutController);

// router.post("/refresh-token", () => {
//   console.log("refresh-token");
// });
// router.post("/forget-password", () => {
//   console.log("forget-password");
// });
// router.post("/reset-password", () => {
//   console.log("reset-password");
// });
// router.post("/logout", () => {
//   console.log("logout");
// });
// router.get("/user-info", () => {
//   console.log("user-info");
// });

export default router;
