const normalizeBackendUrl = (apiBaseUrl, backendUrl) => {
  if (backendUrl) return backendUrl.replace(/\/$/, "");

  if (!apiBaseUrl) return "";

  return apiBaseUrl
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "");
};

const fallbackApiBaseUrl = import.meta.env.DEV
  ? "http://localhost:3000/api/v1"
  : "";
const fallbackBackendUrl = import.meta.env.DEV ? "http://localhost:3000" : "";
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || fallbackApiBaseUrl;
const backendUrl = import.meta.env.VITE_API_BACKEND_URL || fallbackBackendUrl;

export const ENV = {
  API_BASE_URL: apiBaseUrl,
  BACKEND_URL: normalizeBackendUrl(apiBaseUrl, backendUrl),
};
