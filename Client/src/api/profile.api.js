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

export const getProfile = () => {
  return axiosApi.get("/profile/me");
};

export const profileUpdate = (data) => {
  console.log(data);
  return axiosApi.put("/profile/update", data);
};

// NOTE: Need to change
export const changePassword = (data) => {
  console.log(data);
  return axiosApi.post("/auth/reset-password", data);
};

export const profilePicture = (data) => {
  return axiosApi.put("/profile/avatar", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const roleRequest = (data) => {
  console.log(data);
  return axiosApi.post("/profile/request-role", data);
};

export const emailChangeRequest = (email) => {
  return axiosApi.post("/profile/change-email", { email });
};

  