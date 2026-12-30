import { getFileUrl, getDownloadUrl } from "../utils/fileUrl";

export { getDownloadUrl };
import api from "./axios.config";

// Get settings (admin only)
export const getSettings = async () => {
  return await api.get("/settings");
};

// Get settings (public route)
export const getPublicSettings = async () => {
  return await api.get("/settings/public");
};

// Update settings
export const updateSettings = async (data) => {
  return await api.put("/settings", data);
};

// Upload Call for Paper PDF
export const uploadCallForPaperPdf = async (file) => {
  const formData = new FormData();
  formData.append("pdf", file);

  return await api.post("/settings/call-for-paper", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Get latest Call for Paper PDF (metadata)
export const getLatestCallForPaperPdf = async () => {
  return await api.get("/settings/call-for-paper/latest");
};

// Get Call for Paper PDF list (metadata) with pagination/search
export const getCallForPaperPdfList = async (params = {}) => {
  return await api.get("/settings/call-for-paper/list", { params });
};

// Delete a Call for Paper PDF (admin only)
export const deleteCallForPaperPdf = async (id) => {
  return await api.delete(`/settings/call-for-paper/${id}`);
};

// Build a Call for Paper PDF URL from a stored path
export const getCallForPaperPdfUrl = (path) => getFileUrl(path);

// Fetch the latest Call for Paper preview as a Blob through the API
export const fetchCallForPaperPdfBlob = async () => {
  const response = await api.get("/settings/call-for-paper/pdf", {
    responseType: "blob",
  });
  return response.data;
};
