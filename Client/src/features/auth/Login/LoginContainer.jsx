import { useState } from "react";
import LoginPresenter from "./LoginPresenter";
import { useAuth } from "../../../context/AuthContext";

export default function LoginContainer() {
  const { login, loading, user } = useAuth();
  const [error, setError] = useState(null);
  // const navigate = useNavigate();

  const handleSubmit = async (formData) => {
    try {
      setError(null);
      const result = await login(formData); // 🔥 context handles API + user state
      console.log("data", user);
      // navigate("/"); // redirect after login
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <LoginPresenter onSubmit={handleSubmit} loading={loading} error={error} />
  );
}
