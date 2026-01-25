import axiosApi from "./axios.config";

export const registerApi = (data) => {
  return axiosApi.post("/auth/register", data);
};
export const loginApi = (data) => {
  return axiosApi.post("/auth/login", data);
};
export const forgetPasswordApi = (data) => {
  return axiosApi.post("/auth/forgot-password", data);
};

export const resetPasswordWithTokenApi = (token, data) => {
  return axiosApi.post(`/auth/reset-password/${token}`, data);
};
