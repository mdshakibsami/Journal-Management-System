import { useState } from "react";
import LoginPresenter from "./LoginPresenter";
import { useAuth } from "../../../context/AuthContext";
import { Navigate, useNavigate, useLocation } from "react-router";

export default function LoginContainer() {
  const { login, loading, user } = useAuth();
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Get the redirect path from state (set by PrivateRoute) or default to home
  const from = location.state?.from?.pathname || "/";

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (formData) => {
    try {
      setError(null);

      /* formData এখন captchaToken সহ আসছে */
      await login(formData);

      // Redirect to the original intended page or home
      navigate(from, { replace: true });
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || "Invalid credentials";

      console.error("Login error in container:", errorMessage);
      setError(errorMessage);
    }
  };

  return (
    <LoginPresenter onSubmit={handleSubmit} loading={loading} error={error} />
  );
}
