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

/**
 * Build a direct-download URL for a stored file. Cloudinary URLs use the
 * fl_attachment delivery flag so browsers download instead of opening inline.
 * @param {string|null|undefined} filePath Stored file path or absolute URL.
 * @returns {string} Direct-download URL, or an empty string for missing input.
 */
export const getDownloadUrl = (filePath) => {
  const url = getFileUrl(filePath);
  if (!url) return "";
  if (
    url.includes("res.cloudinary.com") &&
    url.includes("/upload/") &&
    !url.includes("/upload/fl_attachment/")
  ) {
    return url.replace("/upload/", "/upload/fl_attachment/");
  }
  return url;
};
