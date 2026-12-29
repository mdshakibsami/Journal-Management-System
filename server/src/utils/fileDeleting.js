import fs from "fs";
import path from "path";
import { logger } from "./logger.js";
import {
  deleteFromCloudinary,
  getPublicIdFromUrl,
} from "../cloudinary/index.js";

/**
 * Delete a file from Cloudinary using a full URL or public ID.
 */
export const deleteFileIfExists = async (fileUrl, resourceType = "auto") => {
  try {
    if (!fileUrl) return;

    if (fileUrl.includes("cloudinary.com")) {
      const publicId = getPublicIdFromUrl(fileUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId, resourceType);
      }
      return;
    }

    if (/^https?:\/\//i.test(fileUrl)) return;

    const uploadsRoot = path.resolve(process.cwd(), "uploads");
    const relativePath = String(fileUrl)
      .replace(/^\/+/, "")
      .replace(/\\/g, "/");
    const normalizedPath = relativePath.startsWith("uploads/")
      ? relativePath
      : `uploads/${relativePath}`;
    const absolutePath = path.resolve(process.cwd(), normalizedPath);

    if (
      absolutePath.startsWith(`${uploadsRoot}${path.sep}`) &&
      fs.existsSync(absolutePath)
    ) {
      await fs.promises.unlink(absolutePath);
    }
  } catch (err) {
    logger.error({ err }, "Error deleting file from Cloudinary");
  }
};
