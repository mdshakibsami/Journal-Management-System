// ==================== OLD LOCAL STORAGE SETUP (COMMENTED OUT) ====================
// This code was used to store files locally on disk. It has been replaced with Cloudinary storage.
// Kept for reference and backup purposes.
/*
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.join(process.cwd(), "uploads/profile");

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
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    console.log("This is the current file",file)
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter,
});

export default upload;
*/

// ==================== NEW CLOUDINARY SETUP ====================
// Using Cloudinary for file storage instead of local disk storage
import { uploadProfileCloudinary } from "../Cloudinary/index.js";

export default uploadProfileCloudinary;
