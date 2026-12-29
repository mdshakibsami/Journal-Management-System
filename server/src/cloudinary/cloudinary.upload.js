import cloudinary from "./cloudinary.config.js";
import { Readable } from "stream";

/**
 * Upload file to Cloudinary
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} fileName - Original file name
 * @param {string} folder - Cloudinary folder path (e.g., "JMS/articles")
 * @param {string} resourceType - Resource type: 'auto', 'image', 'video', 'raw'
 * @returns {Promise<Object>} - Upload result with secure_url and public_id
 */
export const uploadToCloudinary = async (
  fileBuffer,
  fileName,
  folder,
  resourceType = "auto"
) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder, // organize files in folders
        resource_type: resourceType,
        public_id: fileName.replace(/\.[^/.]+$/, ""), // Remove extension
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    // Convert buffer to stream and pipe it
    Readable.from(fileBuffer).pipe(stream);
  });
};

/**
 * Upload file from stream to Cloudinary
 * @param {Stream} fileStream - File stream
 * @param {string} fileName - Original file name
 * @param {string} folder - Cloudinary folder path
 * @param {string} resourceType - Resource type
 * @returns {Promise<Object>} - Upload result
 */
export const uploadStreamToCloudinary = async (
  fileStream,
  fileName,
  folder,
  resourceType = "auto"
) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
        public_id: fileName.replace(/\.[^/.]+$/, ""),
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    fileStream.pipe(stream);
  });
};

/**
 * Parse Cloudinary URL to get public_id
 * @param {string} url - Cloudinary URL
 * @returns {string} - Public ID
 */
export const getPublicIdFromUrl = (url) => {
  if (!url) return null;
  try {
    // URL format: https://res.cloudinary.com/cloud_name/image/upload/v.../folder/public_id.ext
    const parts = url.split("/");
    const fileWithExt = parts[parts.length - 1];
    return fileWithExt.split(".")[0];
  } catch (error) {
    return null;
  }
};
