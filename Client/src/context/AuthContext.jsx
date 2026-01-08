/**
 * Authentication Context
 * Manages user authentication state across the application
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
// Note: useNavigate can be imported if navigation is needed after auth actions
import toast from "react-hot-toast";
import { STORAGE_KEYS, ROUTES } from "../utils/constants";
import {
  getStoredToken,
  setStoredToken,
  getStoredUser,
  setStoredUser,
  clearAuthStorage,
  getErrorMessage,
} from "../utils/helpers";
import { loginUser, logoutUser, registerUser } from "../services/authService";

// Create the context
const AuthContext = createContext(null);

/**
 * Custom hook to use auth context
 * @returns {object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

/**
 * Auth Provider Component
 * Wraps the app to provide authentication state
 */
export const AuthProvider = ({ children }) => {
  // State for user and loading
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedUser = getStoredUser();
        const accessToken = getStoredToken(STORAGE_KEYS.ACCESS_TOKEN);

        if (storedUser && accessToken) {
          setUser(storedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        clearAuthStorage();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Handle user login
   * @param {object} credentials - Login credentials
   * @returns {Promise<object>} Login result
   */
  const login = useCallback(async (credentials) => {
    try {
      setIsLoading(true);
      const response = await loginUser(credentials);

      const { user: userData, accessToken, refreshToken } = response.data;

      // Store tokens and user data
      setStoredToken(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      setStoredToken(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      setStoredUser(userData);

      // Update state
      setUser(userData);
      setIsAuthenticated(true);

      toast.success(response.message || "Login successful!");

      return { success: true, user: userData };
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Handle user registration
   * @param {object} userData - Registration data
   * @returns {Promise<object>} Registration result
   */
  const register = useCallback(async (userData) => {
    try {
      setIsLoading(true);
      const response = await registerUser(userData);

      toast.success(
        response.message || "Registration successful! Please login."
      );

      return { success: true, data: response.data };
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Handle user logout
   */
  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await logoutUser();
      toast.success("Logged out successfully");
    } catch (error) {
      // Still logout locally even if API call fails
      console.error("Logout error:", error);
    } finally {
      // Clear local state and storage
      clearAuthStorage();
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  }, []);

  /**
   * Update user data in context and storage
   * @param {object} updatedData - Partial user data to update
   */
  const updateUser = useCallback((updatedData) => {
    setUser((prevUser) => {
      const newUser = { ...prevUser, ...updatedData };
      setStoredUser(newUser);
      return newUser;
    });
  }, []);

  /**
   * Check if user has a specific role
   * @param {string|string[]} roles - Required role(s)
   * @returns {boolean} True if user has the role
   */
  const hasRole = useCallback(
    (roles) => {
      if (!user) return false;

      if (Array.isArray(roles)) {
        return roles.includes(user.role);
      }

      return user.role === roles;
    },
    [user]
  );

  // Context value
  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    register,
    updateUser,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
