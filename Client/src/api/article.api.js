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

// By user
export const submitArticle = (formData) => {
  return axiosApi.post("/articles/submit", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const myArticles = () => {
  return axiosApi.get("/profile/articles");
};

export const myArticleDetails = (id) => {
  return axiosApi.get(`/profile/articles/${id}`);
};

export const updateArticle = (id, formData) => {
  return axiosApi.put(`/articles/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteArticle = (id) => {
  return axiosApi.delete(`/profile/articles/${id}`);
};

// Get all published articles (Public)
export const getPublishedArticles = () => {
  return axiosApi.get("/articles/published");
};

// Get all issues/volumes (Public)
export const getAllIssues = () => {
  return axiosApi.get("/articles/issues");
};

// Get latest issue with articles (Public)
export const getLatestIssue = () => {
  return axiosApi.get("/articles/issues/latest");
};

// Get articles by specific volume and issue (Public)
export const getArticlesByIssue = (volume, number) => {
  return axiosApi.get(`/articles/issues/${volume}/${number}`);
};

// Get published article detail within a volume/issue (Public)
export const getPublishedArticleByIssue = (volume, number, articleId) => {
  return axiosApi.get(`/articles/issues/${volume}/${number}/${articleId}`);
};

// Get latest 3 issues for homepage (Public)
export const getLatestIssuesForHome = () => {
  return axiosApi.get("/articles/home/issues");
};

// Get latest 4 articles for homepage (Public)
export const getLatestArticlesForHome = () => {
  return axiosApi.get("/articles/home/articles");
};

// ==================== EDITOR/ADMIN APIs ====================

// Get all articles (Editor/Admin)
export const getAllArticles = (params) => {
  return axiosApi.get("/articles/all", { params });
};

// Get single article details (Editor/Admin)
export const getArticleDetails = (id) => {
  return axiosApi.get(`/articles/all/${id}`);
};

// Delete article (Editor/Admin)
export const deleteArticleByAdmin = (id) => {
  return axiosApi.delete(`/articles/${id}`);
};

// Get recommended reviewers for an article (Editor/Admin)
export const getRecommendedReviewers = (articleId, search = "") => {
  const params = search ? { search } : {};
  return axiosApi.get(`/admin/recommended-reviewers/${articleId}`, {
    params,
  });
};

// Assign reviewers to an article (Admin)
export const assignReviewers = (articleId, reviewersData) => {
  return axiosApi.post(`/admin/${articleId}/assign-reviewers`, {
    reviewers: reviewersData,
  });
};

// Delete/Remove a reviewer from an article (Admin)
export const removeReviewer = (articleId, reviewerId) => {
  return axiosApi.delete(`/admin/${articleId}/reviewers/${reviewerId}`);
};

// Accept an article (Editor/Admin)
export const acceptArticle = (articleId) => {
  return axiosApi.put(`/articles/${articleId}/accept`);
};

// Request revision for an article (Editor/Admin)
export const requestRevision = (articleId, message, revisionType) => {
  return axiosApi.put(`/articles/${articleId}/revision-required`, {
    message,
    revisionType,
  });
};

// Reject an article (Editor/Admin)
export const rejectArticle = (articleId, message) => {
  return axiosApi.put(`/admin/${articleId}/reject`, { message });
};

// ==================== REVIEWER APIs ====================

// Get all articles assigned to logged-in reviewer (Reviewer)
export const getMyAssignedArticles = () => {
  return axiosApi.get("/articles/my-reviews");
};

// Get detailed information of a specific assigned article (Reviewer)
export const getAssignedArticleDetails = (articleId) => {
  return axiosApi.get(`/articles/assigned-article-details/${articleId}`);
};

// Submit a review for an article (Reviewer)
export const submitReview = (articleId, reviewData) => {
  return axiosApi.post(`/articles/${articleId}/reviews`, reviewData);
};

// Edit an existing review for an article (Reviewer)
export const editReview = (articleId, reviewData) => {
  return axiosApi.put(`/articles/${articleId}/reviews`, reviewData);
};

// Respond to review invitation (Reviewer)
export const respondToReviewInvitation = (articleId, response) => {
  return axiosApi.patch(`/articles/${articleId}/invitation-response`, {
    response,
  });
};
