const normalizeBackendUrl = (apiBaseUrl, backendUrl) => {
  if (backendUrl) return backendUrl.replace(/\/$/, "");

  if (!apiBaseUrl) return "";

  return apiBaseUrl
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "");
};

export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  BACKEND_URL: normalizeBackendUrl(
    import.meta.env.VITE_API_BASE_URL,
    import.meta.env.VITE_API_BACKEND_URL,
  ),
};
