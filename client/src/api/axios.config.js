import axios from "axios";
import { ENV } from "../utils/env";

if (!ENV.API_BASE_URL) {
  throw new Error("ENV.API_BASE_URL is not configured");
}

const axiosApi = axios.create({
  baseURL: ENV.API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

const onRefreshComplete = (error = null) => {
  refreshSubscribers.forEach((callback) => callback(error));
  refreshSubscribers = [];
};

// Request interceptor: Add CSRF token if available
axiosApi.interceptors.request.use(
  (config) => {
    const csrfToken = document.cookie
      .split("; ")
      .find((row) => row.startsWith("XSRF-TOKEN="))
      ?.split("=")[1];

    if (csrfToken) {
      config.headers["X-XSRF-TOKEN"] = csrfToken;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle 401 and auto-refresh
axiosApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Network error
    if (!error.response) {
      return Promise.reject(error);
    }

    // 401 Unauthorized - attempt token refresh
    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/login") &&
      !originalRequest.url.includes("/auth/register") &&
      !originalRequest.url.includes("/auth/refresh-token") &&
      !originalRequest.url.includes("/auth/verify")
    ) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((err) => {
            if (err) {
              reject(err);
            } else {
              resolve(axiosApi(originalRequest));
            }
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axiosApi.post("/auth/refresh-token");
        isRefreshing = false;
        onRefreshComplete();
        return axiosApi(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        onRefreshComplete(refreshError);

        // Dispatch event for app-level logout handling
        window.dispatchEvent(new Event("force-logout"));

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosApi;
