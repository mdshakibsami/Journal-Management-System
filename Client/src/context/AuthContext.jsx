import { createContext, useContext, useState } from "react";
import { loginApi } from "../api/auth.api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // REGISTER
  const register = async (formData) => {
    setLoading(true);
    try {
      const res = await loginApi(formData);
      console.log(res.data.user);
      // Registration successful - verification email sent
      return true;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => useContext(AuthContext);
