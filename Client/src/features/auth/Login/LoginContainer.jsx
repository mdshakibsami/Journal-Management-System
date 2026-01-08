import { useState } from "react";
import LoginPresenter from "./LoginPresenter";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router";

export default function LoginContainer() {
  const { login, loading, user } = useAuth();
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      console.log("User ", user);
      setError(null);
      const result = await login(formData);
      if (result) navigate("/");
      else {
        setError("")
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <LoginPresenter onSubmit={handleSubmit} loading={loading} error={error} />
  );
}
