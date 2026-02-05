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

// Get Call for Paper PDF URL
export const getCallForPaperPdfUrl = () => {
  return `${ENV.BACKEND_URL}/uploads/cfp/call-for-paper.pdf`;
};
