import api from "./axios.config";

export { getFileUrl } from "../utils/fileUrl";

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
