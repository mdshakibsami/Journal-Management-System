import api from "./axios.config";
import { ENV } from "../utils/env.js";

// ==================== URL HELPERS ====================
// Handle both Cloudinary URLs and local file paths

export const getFileUrl = (filePath) => {
  if (!filePath) return "";
  // If path is already an absolute URL (Cloudinary), return as-is
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  // For old local file paths, construct the full URL
  return `${ENV.BACKEND_URL}/${filePath}`;
};

/**
 * Fetch staff information (admin and editors) - PUBLIC ENDPOINT
 * Security: Only returns public information (name, organization, profileImage, role)
 * @returns {Promise} Object with admin and editors array
 */
export const getStaffInfo = async () => {
  return await api.get("/profile/public/staff");
};

/**
 * Fetch journal statistics - PUBLIC ENDPOINT
 * Security: Only returns aggregate counts, no sensitive data
 * Returns: publishedArticles, totalVolumes, totalReviewers, totalUsers
 * @returns {Promise} Statistics object
 */
export const getStatistics = async () => {
  return await api.get("/profile/public/statistics");
};
