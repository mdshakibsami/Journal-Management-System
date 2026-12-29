import { ENV } from "./env";

/**
 * Resolve a Cloudinary URL or legacy local upload path to a browser-usable URL.
 * @param {string|null|undefined} filePath Stored file path or absolute URL.
 * @returns {string} Absolute URL, or an empty string for missing input.
 */
export const getFileUrl = (filePath) => {
  if (!filePath) return "";
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  return `${ENV.BACKEND_URL}/${filePath.replace(/^\/+/, "")}`;
};
