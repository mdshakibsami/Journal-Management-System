import axiosApi from "./axios.config";

export { getFileUrl } from "../utils/fileUrl";

export const getProfile = () => {
  return axiosApi.get("/profile/me");
};

export const profileUpdate = (data) => {
  return axiosApi.put("/profile/update", data);
};

export const changePassword = (data) => {
  return axiosApi.post("/auth/reset-password", data);
};

export const profilePicture = (data) => {
  return axiosApi.put("/profile/avatar", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const roleRequest = (data) => {
  return axiosApi.post("/profile/request-role", data);
};

export const emailChangeRequest = (email) => {
  return axiosApi.post("/profile/change-email", { email });
};

export const verifyNewEmail = (token) => {
  return axiosApi.post(`/profile/new-email-verify/${token}`);
};

  