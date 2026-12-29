import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { resetPasswordWithTokenApi } from "../../../api/auth.api";
import Loader from "../../../components/Shared/Loader";
import AuthShell from "../AuthShell";
import { PASSWORD_REQUIREMENTS_TEXT } from "../../../constants/validation";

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
      setError(getApiErrorMessage(err, "Failed to reset password"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Reset Password"
      title="Set a new password"
      subtitle="Paste the reset token from your email and choose a new password."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="alert alert-error border-burgundy-line bg-burgundy-soft text-sm text-burgundy">
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="alert alert-success border-success-line bg-success-soft text-sm text-success">
            <span>{success}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="reset-token" className="text-sm font-medium text-navy">
            Reset token
          </label>
          <input
            id="reset-token"
            type="text"
            placeholder="Paste token here"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="input input-bordered w-full font-mono text-sm"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reset-password" className="text-sm font-medium text-navy">
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            placeholder="Enter a strong password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input input-bordered w-full"
            autoComplete="new-password"
            required
          />
          <p className="text-xs text-muted">{PASSWORD_REQUIREMENTS_TEXT}</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn w-full border-none bg-navy text-white hover:bg-navy-hover"
        >
          {loading ? <Loader /> : "Reset password"}
        </button>

        <p className="text-center text-sm text-muted">
          <Link
            to="/auth/login"
            className="font-semibold text-navy transition-colors hover:text-burgundy"
          >
            Back to login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
