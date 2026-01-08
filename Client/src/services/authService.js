/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import api from "./api";

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @param {string} userData.name - User's full name
 * @param {string} userData.username - Unique username
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @returns {Promise} API response with created user
 */
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

/**
 * Login user
 * @param {object} credentials - Login credentials
 * @param {string} credentials.email - User's email (optional if username provided)
 * @param {string} credentials.username - User's username (optional if email provided)
 * @param {string} credentials.password - User's password
 * @returns {Promise} API response with user data and tokens
 */
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

/**
 * Logout current user
 * @returns {Promise} API response
 */
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

/**
 * Refresh access token
 * @param {string} refreshToken - Current refresh token
 * @returns {Promise} API response with new tokens
 */
export const refreshAccessToken = async (refreshToken) => {
  const response = await api.post("/auth/refresh-token", { refreshToken });
  return response.data;
};

/**
 * Reset password (for logged-in users)
 * @param {object} passwordData - Password data
 * @param {string} passwordData.oldPassword - Current password
 * @param {string} passwordData.newPassword - New password
 * @returns {Promise} API response
 */
export const resetPassword = async (passwordData) => {
  const response = await api.post("/auth/reset-password", passwordData);
  return response.data;
};

// TODO: Implement when backend endpoints are available
// export const forgotPassword = async (email) => {
//   const response = await api.post('/auth/forgot-password', { email });
//   return response.data;
// };

// TODO: Implement when backend endpoints are available
// export const verifyEmail = async (token) => {
//   const response = await api.post('/auth/verify-email', { token });
//   return response.data;
// };
