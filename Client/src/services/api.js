/**
 * Axios API Configuration
 * Central API instance with interceptors for authentication
 */

import axios from "axios";
import { API_BASE_URL, STORAGE_KEYS } from "../utils/constants";
import {
  getStoredToken,
  setStoredToken,
  clearAuthStorage,
} from "../utils/helpers";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for cookies (refresh token)
});

// Request interceptor - Add access token to headers
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken(STORAGE_KEYS.ACCESS_TOKEN);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh the token
        const refreshToken = getStoredToken(STORAGE_KEYS.REFRESH_TOKEN);

        if (!refreshToken) {
          // No refresh token available, clear auth and reject
          clearAuthStorage();
          window.location.href = "/login";
          return Promise.reject(error);
        }

        // Call refresh token endpoint
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          { refreshToken },
          { withCredentials: true }
        );

        const { accessToken, refreshToken: newRefreshToken } =
          response.data.data;

        // Store new tokens
        setStoredToken(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
        setStoredToken(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);

        // Update the original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        clearAuthStorage();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
