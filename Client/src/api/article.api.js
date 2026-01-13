import axiosApi from "./axios.config";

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

export const getAllArticles = (params) => {
  return axiosApi.get("/articles/all", { params });
};
