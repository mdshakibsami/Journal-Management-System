/**
 * Article Service
 * Handles all article-related API calls
 *
 * NOTE: These endpoints are placeholders. Update the API paths
 * when the backend article endpoints are implemented.
 */

import api from "./api";

// ===================== Author Endpoints =====================

/**
 * Submit a new article
 * TODO: Update endpoint when backend is implemented
 * @param {FormData} articleData - Article data with file attachments
 * @returns {Promise} API response with created article
 */
export const submitArticle = async (articleData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post("/articles", articleData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Get current user's submitted articles
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters
 * @returns {Promise} API response with user's articles
 */
export const getMyArticles = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/articles/my-submissions", { params });
  return response.data;
};

/**
 * Update article (for revisions)
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @param {FormData} articleData - Updated article data
 * @returns {Promise} API response with updated article
 */
export const updateArticle = async (articleId, articleData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/articles/${articleId}`, articleData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Delete/withdraw article
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @returns {Promise} API response
 */
export const withdrawArticle = async (articleId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.delete(`/articles/${articleId}`);
  return response.data;
};

// ===================== Public Endpoints =====================

/**
 * Get all published articles (public)
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters (page, limit, search, journalId, status)
 * @returns {Promise} API response with articles list
 */
export const getPublishedArticles = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/articles", { params });
  return response.data;
};

/**
 * Get single article by ID
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @returns {Promise} API response with article details
 */
export const getArticleById = async (articleId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get(`/articles/${articleId}`);
  return response.data;
};

/**
 * Search articles
 * TODO: Update endpoint when backend is implemented
 * @param {object} searchParams - Search parameters
 * @returns {Promise} API response with search results
 */
export const searchArticles = async (searchParams) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/articles/search", { params: searchParams });
  return response.data;
};

// ===================== Editor Endpoints =====================

/**
 * Get all articles for editor management
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters
 * @returns {Promise} API response with all articles
 */
export const getAllArticlesForEditor = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/articles/manage", { params });
  return response.data;
};

/**
 * Assign reviewers to an article
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @param {string[]} reviewerIds - Array of reviewer user IDs
 * @returns {Promise} API response
 */
export const assignReviewers = async (articleId, reviewerIds) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post(`/articles/${articleId}/assign-reviewers`, {
    reviewerIds,
  });
  return response.data;
};

/**
 * Update article status (Editor decision)
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @param {string} status - New status
 * @param {string} comments - Editor comments
 * @returns {Promise} API response
 */
export const updateArticleStatus = async (articleId, status, comments = "") => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/articles/${articleId}/status`, {
    status,
    comments,
  });
  return response.data;
};

/**
 * Publish article (assign DOI if applicable)
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @param {object} publishData - Publishing details (issue, volume, etc.)
 * @returns {Promise} API response
 */
export const publishArticle = async (articleId, publishData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post(
    `/articles/${articleId}/publish`,
    publishData
  );
  return response.data;
};

// ===================== Reviewer Endpoints =====================

/**
 * Get articles assigned for review
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters
 * @returns {Promise} API response with assigned articles
 */
export const getAssignedArticles = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/articles/review-assignments", { params });
  return response.data;
};

/**
 * Submit review for an article
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @param {object} reviewData - Review data (decision, comments, etc.)
 * @returns {Promise} API response
 */
export const submitReview = async (articleId, reviewData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post(`/articles/${articleId}/review`, reviewData);
  return response.data;
};

/**
 * Get reviews for an article (Editor view)
 * TODO: Update endpoint when backend is implemented
 * @param {string} articleId - Article ID
 * @returns {Promise} API response with reviews
 */
export const getArticleReviews = async (articleId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get(`/articles/${articleId}/reviews`);
  return response.data;
};
