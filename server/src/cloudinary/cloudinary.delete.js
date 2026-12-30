import { logger } from "../utils/logger.js";
import cloudinary from "./cloudinary.config.js";

/**
 * Delete file from Cloudinary by public_id
 * @param {string} publicId - Cloudinary public ID
 * @param {string} resourceType - Resource type: 'image', 'video', 'raw'
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteFromCloudinary = async (publicId, resourceType = "auto") => {
  try {
    if (!publicId || process.env.NODE_ENV === "test") {
      return { result: "ok" };
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return result;
  } catch (error) {
    logger.error({ err: error }, "Error deleting file from Cloudinary");
    // Don't throw error, just log it - deletion errors shouldn't crash the app
    return { error: error.message };
  }
};
