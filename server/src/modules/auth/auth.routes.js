import express from "express";
import { registerUserController } from "./auth.controllers.js";

const router = express.Router();

router.post("/register", registerUserController);

// router.post("/login", () => {
//   console.log("login");
// });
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
