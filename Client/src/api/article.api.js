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

export const getAllArticles = (params) => {
  return axiosApi.get("/articles/all", { params });
};
