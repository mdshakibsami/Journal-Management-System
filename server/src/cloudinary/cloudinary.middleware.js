import multer from "multer";
import fs from "fs";
import path from "path";
import { uploadToCloudinary } from "./cloudinary.upload.js";
import { FILE_SIZE_LIMITS } from "../constants/limits.js";

class FileValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "FileValidationError";
  }
}

const memoryStorage = multer.memoryStorage();

const articleFileFilter = (req, file, cb) => {
  if (file.fieldname === "manuscript" || file.fieldname === "proofCopy") {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new FileValidationError("File must be a PDF"), false);
    }
  } else if (file.fieldname === "cover") {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new FileValidationError("Cover must be an image file"), false);
    }
  } else {
    cb(new FileValidationError("Unexpected field"), false);
  }
};

const cfpFileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new FileValidationError("Only PDF files are allowed!"), false);
  }
};

const profileFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new FileValidationError("Only image files are allowed"), false);
  }
};

export const uploadArticleCloudinary = multer({
  storage: memoryStorage,
  fileFilter: articleFileFilter,
  limits: { fileSize: FILE_SIZE_LIMITS.MANUSCRIPT },
});

export const uploadCFPCloudinary = multer({
  storage: memoryStorage,
  fileFilter: cfpFileFilter,
  limits: { fileSize: FILE_SIZE_LIMITS.CALL_FOR_PAPERS },
});

export const uploadProfileCloudinary = multer({
  storage: memoryStorage,
  fileFilter: profileFileFilter,
  limits: { fileSize: FILE_SIZE_LIMITS.PROFILE_IMAGE },
});

export const CLOUDINARY_ROOT_FOLDER =
  (process.env.CLOUDINARY_FOLDER || "JMS").trim().replace(/^\/+|\/+$/g, "") ||
  "JMS";

const resolveFolder = (folder) => {
  const normalized = String(folder || "").trim().replace(/^\/+|\/+$/g, "");
  if (!normalized || normalized === "JMS") return CLOUDINARY_ROOT_FOLDER;
  if (normalized.startsWith("JMS/")) {
    return `${CLOUDINARY_ROOT_FOLDER}/${normalized.slice(4)}`;
  }
  return normalized;
};

export const uploadFileToCloudinary = async (
  file,
  folder,
  resourceType = "auto",
) => {
  if (!file) {
    throw new Error("No file provided");
  }

  const resolvedFolder = resolveFolder(folder);

  if (process.env.NODE_ENV === "test") {
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      url: `https://test.cloudinary.local/${resolvedFolder}/${suffix}-${file.originalname}`,
      publicId: `test/${resolvedFolder}/${suffix}`,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  const hasCloudinaryConfig = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );

  if (!hasCloudinaryConfig) {
    const relativeFolder = String(folder || "")
      .replace(/^JMS\/?/, "")
      .replace(/^\/+|\/+$/g, "");
    const localDirectories = {
      "articles/manuscripts": "uploads/article",
      "articles/proofCopies": "uploads/article",
      profiles: "uploads/profile",
      cfp: "uploads/cfp",
    };
    const subdirectory = localDirectories[relativeFolder] || "uploads";
    const safeName = path
      .basename(file.originalname || "upload")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName || "file"}`;
    const absoluteDirectory = path.join(process.cwd(), subdirectory);
    const absolutePath = path.join(absoluteDirectory, uniqueName);
    fs.mkdirSync(absoluteDirectory, { recursive: true });
    fs.writeFileSync(absolutePath, file.buffer);
    const relativePath = `${subdirectory}/${uniqueName}`.replace(/\\/g, "/");

    return {
      url: relativePath,
      publicId: relativePath,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  try {
    const result = await uploadToCloudinary(
      file.buffer,
      file.originalname,
      resolvedFolder,
      resourceType,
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
