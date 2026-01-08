import { registerApi } from "../../../api/auth.api";
import { useState } from "react";
import RegisterPresenter from "./RegisterPresenter";
import { useAuth } from "../../../context/AuthContext";
import { Navigate } from "react-router";

export default function RegisterContainer() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showVerify, setShowVerify] = useState(false);
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (formData) => {
    try {
      setError(null);

      if (
        !formData.name ||
        !formData.username ||
        !formData.email ||
        !formData.password
      ) {
        setError("All fields are required");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError("Invalid email address");
        return;
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        setError(
          "Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 lowercase letter, and 1 number"
        );
        return;
      }

      setLoading(true);
      await registerApi(formData);
      setShowVerify(true);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterPresenter
      onSubmitRegister={handleSubmit}
      loading={loading}
      error={error}
      showVerify={showVerify}
    />
  );
}
