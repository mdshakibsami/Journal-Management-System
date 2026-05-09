import multer from "multer";
import { uploadToCloudinary, getPublicIdFromUrl } from "./cloudinary.upload.js";
import { deleteFromCloudinary } from "./cloudinary.delete.js";

/**
 * Multer storage for Cloudinary - stores file in memory
 */
const memoryStorage = multer.memoryStorage();

/**
 * File filter for article uploads (PDFs for manuscript/proofCopy, images for cover)
 */
const articleFileFilter = (req, file, cb) => {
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

/**
 * File filter for CFP uploads (PDFs only)
 */
const cfpFileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed!"), false);
  }
};

/**
 * File filter for profile uploads (Images only)
 */
const profileFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

/**
 * Middleware to handle article uploads to Cloudinary
 */
export const uploadArticleCloudinary = multer({
  storage: memoryStorage,
  fileFilter: articleFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

/**
 * Middleware to handle CFP uploads to Cloudinary
 */
export const uploadCFPCloudinary = multer({
  storage: memoryStorage,
  fileFilter: cfpFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

/**
 * Middleware to handle profile uploads to Cloudinary
 */
export const uploadProfileCloudinary = multer({
  storage: memoryStorage,
  fileFilter: profileFileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
});

/**
 * Helper function to upload file to Cloudinary
 * @param {Object} file - Multer file object
 * @param {string} folder - Cloudinary folder path
 * @param {string} resourceType - Resource type (auto, image, raw)
 * @returns {Promise<Object>} - Upload result with url and publicId
 */
export const uploadFileToCloudinary = async (file, folder, resourceType = "auto") => {
  if (!file) {
    throw new Error("No file provided");
  }

  try {
    const result = await uploadToCloudinary(
      file.buffer,
      file.originalname,
      folder,
      resourceType
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  } catch (error) {
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};
