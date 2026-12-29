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

/**
 * Delete multiple files from Cloudinary
 * @param {string[]} publicIds - Array of public IDs
 * @param {string} resourceType - Resource type
 * @returns {Promise<Object>} - Deletion results
 */
export const deleteMultipleFromCloudinary = async (
  publicIds,
  resourceType = "auto"
) => {
  try {
    if (!Array.isArray(publicIds) || publicIds.length === 0) {
      return { deleted_count: 0 };
    }

    const results = await Promise.all(
      publicIds.map((publicId) =>
        deleteFromCloudinary(publicId, resourceType)
      )
    );

    return {
      deleted_count: results.filter((r) => r.result === "ok").length,
      results,
    };
  } catch (error) {
    logger.error({ err: error }, "Error deleting multiple files from Cloudinary");
    return { error: error.message };
  }
};
