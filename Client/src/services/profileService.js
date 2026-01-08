/**
 * Profile Service
 * Handles all profile-related API calls
 *
 * NOTE: These endpoints are placeholders. Update the API paths
 * when the backend profile endpoints are implemented.
 */

import api from "./api";

/**
 * Get current user's profile
 * TODO: Update endpoint when backend is implemented
 * @returns {Promise} API response with user profile
 */
export const getProfile = async () => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/profile");
  return response.data;
};

/**
 * Update user profile
 * TODO: Update endpoint when backend is implemented
 * @param {object} profileData - Profile data to update
 * @returns {Promise} API response with updated profile
 */
export const updateProfile = async (profileData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put("/profile", profileData);
  return response.data;
};

/**
 * Update profile image
 * TODO: Update endpoint when backend is implemented
 * @param {FormData} formData - Form data with image file
 * @returns {Promise} API response with updated profile
 */
export const updateProfileImage = async (formData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post("/profile/image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Request role upgrade (e.g., author to reviewer)
 * TODO: Update endpoint when backend is implemented
 * @param {string} requestedRole - Role being requested
 * @returns {Promise} API response
 */
export const requestRoleUpgrade = async (requestedRole) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post("/profile/request-role", { requestedRole });
  return response.data;
};

/**
 * Get user's role requests
 * TODO: Update endpoint when backend is implemented
 * @returns {Promise} API response with role requests
 */
export const getRoleRequests = async () => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/profile/role-requests");
  return response.data;
};
