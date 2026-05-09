import axiosApi from "./axios.config";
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

// Get all users (Editor/Admin) with pagination/search
export const getAllUsers = (params = {}) => {
  return axiosApi.get("/admin/all-users", { params });
};

// Delete a user (Admin only)
export const deleteUser = (userId) => {
  return axiosApi.delete(`/admin/user/${userId}`);
};

// Get all pending role requests (Admin only)
export const getPendingRoleRequests = () => {
  return axiosApi.get("/admin/pending-role-requests");
};

// Handle role request - approve/reject (Admin only)
export const handleRoleRequest = (userId, action, reason = "") => {
  return axiosApi.patch(`/admin/role-request/${userId}`, {
    action,
    reason,
  });
};

// Get all issues (Admin only)
export const getAllIssues = () => {
  return axiosApi.get("/admin/all-issues");
};

// Create a new issue (Admin only)
export const createIssue = (issueData) => {
  return axiosApi.post("/admin/create-issue", issueData);
};

// Get all accepted articles (Admin only)
export const getAcceptedArticles = () => {
  return axiosApi.get("/admin/accepted");
};

// Get specific accepted article details (Admin only)
export const getAcceptedArticleDetails = (articleId) => {
  return axiosApi.get(`/admin/accepted/${articleId}`);
};

// Publish an accepted article to issue (Admin only)
export const publishArticle = (articleId, issueId) => {
  return axiosApi.put(`/admin/${articleId}/publish`, { issueId });
};

// Upload proof copy for accepted article (Admin only)
export const uploadProofCopy = (articleId, formData) => {
  return axiosApi.post(`/admin/accepted/${articleId}/proof-copy`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
