import express from "express";
const router = express.Router();
import { getSettings, updateSettings } from "./settings.controllers.js";
import {
  uploadCallForPaperPdf,
  getCallForPaperPdf,
  getLatestCallForPaperPdf,
  getCallForPaperPdfList,
  deleteCallForPaperPdf,
} from "./callForPaper.controllers.js";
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

// Get latest Call for Paper PDF (public route)
router.get("/call-for-paper/latest", getLatestCallForPaperPdf);

// Get Call for Paper PDF list (admin only)
router.get(
  "/call-for-paper/list",
  verifyJWT,
  adminMiddleware,
  getCallForPaperPdfList,
);

// Delete Call for Paper PDF (admin only)
router.delete(
  "/call-for-paper/:id",
  verifyJWT,
  adminMiddleware,
  deleteCallForPaperPdf,
);

export default router;
