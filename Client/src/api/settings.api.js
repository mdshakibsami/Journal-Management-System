import { ENV } from "../utils/env";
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

// Build Call for Paper PDF URL from path
// ==================== CLOUDINARY MIGRATION ====================
// NEW: If path is already a Cloudinary URL (absolute), return as-is
// OLD: Prepend BACKEND_URL to local path (kept for backward compatibility)
export const getCallForPaperPdfUrl = (path) => {
  if (!path) return "";

  // If path is already an absolute URL (Cloudinary), return as-is
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  // ==================== OLD CODE (Backward Compatibility) ====================
  // For old local file paths, construct the full URL
  return `${ENV.BACKEND_URL}/${path}`;
};

export const getCallForPaperPdfPreviewUrl = () =>
  `${ENV.BACKEND_URL}/api/v1/settings/call-for-paper/pdf`;
