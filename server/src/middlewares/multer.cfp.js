// ==================== OLD LOCAL STORAGE SETUP (COMMENTED OUT) ====================
// This code was used to store files locally on disk. It has been replaced with Cloudinary storage.
// Kept for reference and backup purposes.
/*
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ensure uploads/cfp directory exists
const uploadDir = path.join(__dirname, "../../uploads/cfp");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || ".pdf";
    const baseName = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const safeName = baseName || "call-for-paper";
    cb(null, `${safeName}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF files
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed!"), false);
  }
};

const uploadCFP = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
});

export default uploadCFP;
*/

// ==================== NEW CLOUDINARY SETUP ====================
// Using Cloudinary for file storage instead of local disk storage
import { uploadCFPCloudinary } from "../Cloudinary/index.js";

export default uploadCFPCloudinary;
