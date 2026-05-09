// ==================== OLD LOCAL STORAGE SETUP (COMMENTED OUT) ====================
// This code was used to store files locally on disk. It has been replaced with Cloudinary storage.
// Kept for reference and backup purposes.
/*
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.join(process.cwd(), "uploads/article");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory);
  },
  filename: function (req, file, cb) {
    const fileExtension = path.extname(file.originalname);
    const fileName =
      file.originalname
        .replace(fileExtension, "")
        .toLowerCase()
        .split(" ")
        .join("-") +
      "-" +
      Date.now();
    cb(null, fileName + fileExtension);
  },
});

const fileFilter = (req, file, cb) => {
  // Allow PDF for manuscript, proof copy and images for cover
  if (file.fieldname === "manuscript" || file.fieldname === "proofCopy") {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("File must be a PDF"), false);
    }
  } else if (file.fieldname === "cover") {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Cover must be an image file"), false);
    }
  } else {
    cb(new Error("Unexpected field"), false);
  }
};

const uploadArticle = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter,
});

export default uploadArticle;
*/

// ==================== NEW CLOUDINARY SETUP ====================
// Using Cloudinary for file storage instead of local disk storage
import { uploadArticleCloudinary } from "../Cloudinary/index.js";

export default uploadArticleCloudinary;
