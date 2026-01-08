import React, { useState } from "react";
import { forgetPasswordApi } from "../../../api/auth.api";
import { useNavigate } from "react-router";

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
    <div className="flex justify-center items-center min-h-screen">
      <div className="card w-96 bg-base-100 shadow-xl p-6">
        <h2 className="text-2xl font-semibold text-center mb-4">
          Forgot Password
        </h2>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error mb-3">
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success mb-3">
              <span>{success}</span>
            </div>
          )}

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input input-bordered w-full mb-4"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Sending..." : "Send Reset Email"}
          </button>
        </form>
      </div>
    </div>
  );
}
