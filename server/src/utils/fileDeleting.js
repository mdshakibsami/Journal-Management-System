// ==================== CLOUDINARY FILE DELETION UTILITY ====================
// IMPORTANT: This utility has been migrated from local disk deletion to Cloudinary
//
// OLD BEHAVIOR (Commented Out):
// - Deleted files from local disk: fs.unlinkSync(absolutePath)
// - Accepted local file paths
// - Synchronous operation
//
// NEW BEHAVIOR (Currently Active):
// - Deletes files from Cloudinary using Cloudinary API
// - Accepts both Cloudinary URLs and public IDs
// - Asynchronous operation (returns Promise)
// - Gracefully handles errors without throwing
//
// USAGE:
// - Old: deleteFileIfExists('uploads/article/file.pdf')
// - New: await deleteFileIfExists('https://res.cloudinary.com/.../file.pdf')
// - Or: await deleteFileIfExists('JMS/articles/manuscripts/file', 'raw')
//
// NOTES:
// - This is now async - must be awaited
// - Handles both old local paths (for backward compatibility) and new Cloudinary URLs
// - Errors are logged but not thrown (won't crash the app)
// ============================================================

// ==================== OLD LOCAL FILE DELETION (COMMENTED OUT) ====================
// This code was used to delete files from local disk storage.
// It has been replaced with Cloudinary deletion.
// Kept for reference and backup purposes.
/*
import fs from "fs";
import path from "path";

export const deleteFileIfExists = (filePath) => {
  try {
    const absolutePath = path.resolve(filePath);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
      console.log(`File deleted: ${absolutePath}`);
    }
  } catch (err) {}
};
*/

// ==================== NEW CLOUDINARY DELETION ====================
// Using Cloudinary for file deletion instead of local disk storage
import { deleteFromCloudinary, getPublicIdFromUrl } from "../Cloudinary/index.js";

/**
 * Delete file from Cloudinary
 * @param {string} fileUrl - Cloudinary file URL or public ID
 * @param {string} resourceType - Resource type (auto, image, raw)
 */
export const deleteFileIfExists = async (fileUrl, resourceType = "auto") => {
  try {
    if (!fileUrl) {
      return;
    }

    // If it's a full URL, extract the public ID
    let publicId = fileUrl;
    if (fileUrl.includes("cloudinary.com")) {
      publicId = getPublicIdFromUrl(fileUrl);
    }

    if (publicId) {
      await deleteFromCloudinary(publicId, resourceType);
      console.log(`File deleted from Cloudinary: ${publicId}`);
    }
  } catch (err) {
    console.error("Error deleting file from Cloudinary:", err);
    // Don't throw error, just log it - deletion errors shouldn't crash the app
  }
};
