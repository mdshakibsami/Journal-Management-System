import { useState } from "react";
import { resetPasswordWithTokenApi } from "../../../api/auth.api";
import { useNavigate } from "react-router";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newPassword || !token) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);

      const response = await resetPasswordWithTokenApi(token, { newPassword });
      
      const message = response.data?.message || "Password reset successfully!";
      setSuccess(message + " Redirecting to login...");
      setTimeout(() => navigate("/auth/login"), 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to reset password";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white w-96 p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-center mb-4">
          Reset Password
        </h2>

        {error && <div className="alert alert-error mb-3">{error}</div>}
        {success && <div className="alert alert-success mb-3">{success}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter reset token from email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="input input-bordered w-full mb-4"
            required
          />

          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input input-bordered w-full mb-4"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
