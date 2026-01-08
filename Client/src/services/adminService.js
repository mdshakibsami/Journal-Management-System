/**
 * Admin Service
 * Handles all admin-related API calls
 *
 * NOTE: These endpoints are placeholders. Update the API paths
 * when the backend admin endpoints are implemented.
 */

import api from "./api";

// ===================== User Management =====================

/**
 * Get all users (Admin only)
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters (page, limit, role, search)
 * @returns {Promise} API response with users list
 */
export const getAllUsers = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/admin/users", { params });
  return response.data;
};

/**
 * Get user by ID
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @returns {Promise} API response with user details
 */
export const getUserById = async (userId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get(`/admin/users/${userId}`);
  return response.data;
};

/**
 * Update user role
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @param {string} role - New role
 * @returns {Promise} API response
 */
export const updateUserRole = async (userId, role) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/admin/users/${userId}/role`, { role });
  return response.data;
};

/**
 * Ban/unban user
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @param {boolean} isBanned - Ban status
 * @returns {Promise} API response
 */
export const toggleUserBan = async (userId, isBanned) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/admin/users/${userId}/ban`, { isBanned });
  return response.data;
};

/**
 * Activate/deactivate user
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @param {boolean} isActive - Active status
 * @returns {Promise} API response
 */
export const toggleUserActive = async (userId, isActive) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/admin/users/${userId}/status`, { isActive });
  return response.data;
};

/**
 * Delete user
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @returns {Promise} API response
 */
export const deleteUser = async (userId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};

// ===================== Role Requests =====================

/**
 * Get all pending role requests
 * TODO: Update endpoint when backend is implemented
 * @returns {Promise} API response with role requests
 */
export const getPendingRoleRequests = async () => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/admin/role-requests");
  return response.data;
};

/**
 * Approve role request
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @param {string} requestedRole - Role that was requested
 * @returns {Promise} API response
 */
export const approveRoleRequest = async (userId, requestedRole) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post(`/admin/role-requests/${userId}/approve`, {
    requestedRole,
  });
  return response.data;
};

/**
 * Reject role request
 * TODO: Update endpoint when backend is implemented
 * @param {string} userId - User ID
 * @param {string} requestedRole - Role that was requested
 * @param {string} reason - Rejection reason
 * @returns {Promise} API response
 */
export const rejectRoleRequest = async (userId, requestedRole, reason = "") => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post(`/admin/role-requests/${userId}/reject`, {
    requestedRole,
    reason,
  });
  return response.data;
};

// ===================== Dashboard Stats =====================

/**
 * Get admin dashboard statistics
 * TODO: Update endpoint when backend is implemented
 * @returns {Promise} API response with dashboard stats
 */
export const getDashboardStats = async () => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/admin/dashboard/stats");
  return response.data;
};

// ===================== Reviewers =====================

/**
 * Get all reviewers
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters
 * @returns {Promise} API response with reviewers list
 */
export const getReviewers = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/admin/reviewers", { params });
  return response.data;
};
