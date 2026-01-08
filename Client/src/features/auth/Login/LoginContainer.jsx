import { useState } from "react";
import LoginPresenter from "./LoginPresenter";
import { useAuth } from "../../../context/AuthContext";
import { Navigate, useNavigate } from "react-router";

export default function LoginContainer() {
  const { login, loading, user } = useAuth();
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (formData) => {
    try {
      setError(null);
      await login(formData);
      // If login succeeds, navigate to home
      navigate("/");
    } catch (err) {
      // Extract error message from backend response
      const errorMessage = err.response?.data?.message || err.message || "Invalid credentials";
      console.error("Login error in container:", errorMessage);
      setError(errorMessage);
    }
  };

  return (
    <LoginPresenter onSubmit={handleSubmit} loading={loading} error={error} />
  );
}
