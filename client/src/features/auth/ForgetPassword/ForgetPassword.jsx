import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { Link, useNavigate } from "react-router";
import { forgetPasswordApi } from "../../../api/auth.api";
import Loader from "../../../components/Shared/Loader";
import AuthShell from "../AuthShell";

export default function ForgetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const recaptchaRef = useRef(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email) {
      setError("Email is required");
      return;
    }
    if (!captchaToken) {
      setError("Please complete the reCAPTCHA verification.");
      return;
    }

    try {
      setLoading(true);
      await forgetPasswordApi({ email, captchaToken });
      setEmail("");
      setCaptchaToken(null);
      navigate("/auth/forget-password-pin");
    } catch (err) {
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
      setError(
        getApiErrorMessage(err, "Something went wrong. Try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password Assistance"
      title="Forgot your password?"
      subtitle="Enter the email associated with your account and we will send a reset token."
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
          <label htmlFor="forgot-email" className="text-sm font-medium text-navy">
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input input-bordered w-full"
            autoComplete="email"
            required
          />
        </div>

        <div className="overflow-hidden rounded-md border border-hairline bg-paper p-3">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
            onChange={(token) => setCaptchaToken(token)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn w-full border-none bg-navy text-white hover:bg-navy-hover"
        >
          {loading ? <Loader /> : "Send reset link"}
        </button>

        <p className="text-center text-sm text-muted">
          Remembered your password?{" "}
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
