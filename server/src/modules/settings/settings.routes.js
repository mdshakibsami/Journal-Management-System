import express from "express";
const router = express.Router();
import {
  getSettings,
  updateSettings,
  uploadCallForPaperPdf,
  getCallForPaperPdf,
} from "./settings.controllers.js";
import {
  adminMiddleware,
  verifyJWT,
} from "../../middlewares/authMiddleware.js";
import uploadCFP from "../../middlewares/multer.cfp.js";

// Get settings (admin only)
router.get("/", verifyJWT, adminMiddleware, getSettings);

// Get settings (public route - for frontend pages)
router.get("/public", getSettings);

// Update settings (admin only)
router.put("/", verifyJWT, adminMiddleware, updateSettings);

// Upload Call for Paper PDF (admin only)
router.post(
  "/call-for-paper",
  verifyJWT,
  adminMiddleware,
  uploadCFP.single("pdf"),
  uploadCallForPaperPdf,
);

// Get Call for Paper PDF (public route)
router.get("/call-for-paper/pdf", getCallForPaperPdf);

export default router;
