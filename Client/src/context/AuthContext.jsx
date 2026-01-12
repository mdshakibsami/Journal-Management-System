import { createContext, useContext, useEffect, useState } from "react";
import axiosApi from "../api/axios.config";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Login function
  const login = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      // Backend sets HttpOnly cookies (access + refresh) and returns user
      const loginRes = await axiosApi.post("/auth/login", formData);
      const user = loginRes.data?.data?.user;

      if (user) {
        setUser(user);
        return true;
      }

      throw new Error("Invalid response from server");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Login failed";
      console.error("Login error:", errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await axiosApi.post("/auth/logout"); // clears cookies on backend
    } catch (err) {
      console.log(err);
    } finally {
      setUser(null);
    }
  };

  // Check auth on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosApi.get("/auth/me"); // cookies sent automatically
        const user = res.data?.data?.user;
        console.log("From auth",user)
        setUser(user || null);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();

    // Listen for force-logout events from axios interceptor
    const handleForceLogout = () => {
      setUser(null);
      setError("Session expired. Please login again.");
    };

    window.addEventListener("force-logout", handleForceLogout);

    return () => {
      window.removeEventListener("force-logout", handleForceLogout);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => useContext(AuthContext);
