import React, { useState } from "react";
import { forgetPasswordApi } from "../../../api/auth.api";
import { useNavigate } from "react-router";
import Loader from "../../../components/Shared/Loader";
import forgetIllustration from "../../../assets/forgetpassword.svg";

export default function ForgetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Email is required");
      return;
    }

    try {
      setLoading(true);

      await forgetPasswordApi({ email });
      setEmail("");
      navigate("/auth/forget-password-pin");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Something went wrong. Try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:flex justify-center">
          <img src={forgetIllustration} alt="Forgot password" className="max-h-80 w-auto object-contain" />
        </div>
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
        <div className="space-y-2 mb-6">
          <p className="text-sm uppercase tracking-wide text-green-700 font-semibold text-center">Password assistance</p>
          <h2 className="text-3xl font-semibold ibm-plex-sans text-gray-900 text-center">Forgot your password?</h2>
          <p className="text-gray-600 text-center">Enter the email associated with your account and we’ll send a reset link.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="alert alert-error mb-2"><span>{error}</span></div>}
          {success && <div className="alert alert-success mb-2"><span>{success}</span></div>}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input input-bordered w-full"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-green-600 hover:bg-green-700 text-white border-none"
          >
            {loading ? <Loader /> : "Send reset link"}
          </button>

          <div className="text-center text-sm text-gray-600">
            Remembered your password? <a href="/auth/login" className="text-green-700 font-semibold hover:text-green-800">Back to login</a>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
