import axiosApi from "./axios.config";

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
  return axiosApi.put(`/profile/articles/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteArticle = (id) => {
  return axiosApi.delete(`/profile/articles/${id}`);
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
export const getRecommendedReviewers = (articleId) => {
  return axiosApi.get(`/admin/recommended-reviewers/${articleId}`);
};

// Assign reviewers to an article (Admin)
export const assignReviewers = (articleId, reviewerIds) => {
  return axiosApi.post(`/admin/${articleId}/assign-reviewers`, {
    reviewerIds,
  });
};

// Delete/Remove a reviewer from an article (Admin)
export const removeReviewer = (articleId, reviewerId) => {
  return axiosApi.delete(`/admin/${articleId}/reviewers/${reviewerId}`);
};


