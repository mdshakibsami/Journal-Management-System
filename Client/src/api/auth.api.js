import axiosApi from "./axios.config";

export const registerApi = (data) => {
  return axiosApi.post("/auth/register", data);
};
export const loginApi = (data) => {
  return axiosApi.post("/auth/login", data);
};
