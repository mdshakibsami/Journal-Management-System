import { useState } from "react";
import { resetPasswordWithTokenApi } from "../../../api/auth.api";
import { useNavigate } from "react-router";
import Loader from "../../../components/Shared/Loader";
import emailSentIllustration from "../../../assets/email_send.svg";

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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:flex justify-center">
          <img src={emailSentIllustration} alt="Email sent" className="max-h-80 w-auto object-contain" />
        </div>
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
          <div className="space-y-2 mb-6 text-center">
          <p className="text-sm uppercase tracking-wide text-green-700 font-semibold">Reset password</p>
          <h2 className="text-3xl font-semibold ibm-plex-sans text-gray-900">Enter your reset token</h2>
          <p className="text-gray-600">Paste the token from your email and set a new password.</p>
          </div>

        {error && <div className="alert alert-error mb-3">{error}</div>}
        {success && <div className="alert alert-success mb-3">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Reset token</label>
            <input
              type="text"
              placeholder="Paste token here"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="input input-bordered w-full"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">New password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input input-bordered w-full"
              required
            />
            <p className="text-xs text-gray-500">Use at least 8 characters with upper, lower, and a number.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-green-600 hover:bg-green-700 text-white border-none"
          >
            {loading ? <Loader /> : "Reset password"}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
