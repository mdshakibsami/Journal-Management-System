import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { FaCheckCircle, FaEye, FaEyeSlash } from "react-icons/fa";
import Loader from "../../../components/Shared/Loader";
import ReCAPTCHA from "react-google-recaptcha";
import AuthShell from "../AuthShell";
import { PASSWORD_REQUIREMENTS_TEXT } from "../../../constants/validation";

export default function RegisterPresenter({
  onSubmitRegister,
  loading,
  showVerify,
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [captchaToken, setCaptchaToken] = useState(null);
  const recaptchaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmitRegister({
      name,
      username,
      email,
      password,
      confirmPassword,
      captchaToken,
    });

    recaptchaRef.current.reset();
    setCaptchaToken(null);
  };

  if (showVerify) {
    return (
      <AuthShell
        eyebrow="Account Created"
        title="Verify your email"
        subtitle="A verification link has been sent to your email address. Confirm your account before signing in."
      >
        <div className="rounded-md border border-hairline bg-paper p-6 text-center">
          <FaCheckCircle className="mx-auto mb-3 h-8 w-8 text-success" />
          <p className="text-sm leading-relaxed text-muted">
            Please check your inbox and follow the verification link to activate
            your account.
          </p>
          <button
            onClick={() => navigate("/")}
            className="btn mt-5 w-full border-none bg-navy text-white hover:bg-navy-hover"
          >
            Go to Home
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="New Account"
      title="Create your account"
      subtitle="Join the journal to submit manuscripts, review research, and manage publications."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="register-name" className="text-sm font-medium text-navy">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              placeholder="Dr. Jane Doe"
              className="input input-bordered w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-username" className="text-sm font-medium text-navy">
              Username
            </label>
            <input
              id="register-username"
              type="text"
              placeholder="jane_doe"
              className="input input-bordered w-full"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-email" className="text-sm font-medium text-navy">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            className="input input-bordered w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-password" className="text-sm font-medium text-navy">
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              className="input input-bordered w-full pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <FaEyeSlash className="h-4 w-4" />
              ) : (
                <FaEye className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-muted">{PASSWORD_REQUIREMENTS_TEXT}</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-confirm" className="text-sm font-medium text-navy">
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="register-confirm"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              className="input input-bordered w-full pr-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy"
              aria-label={
                showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"
              }
            >
              {showConfirmPassword ? (
                <FaEyeSlash className="h-4 w-4" />
              ) : (
                <FaEye className="h-4 w-4" />
              )}
            </button>
          </div>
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
          className="btn w-full border-none bg-navy text-white hover:bg-navy-hover"
          disabled={loading}
        >
          {loading ? <Loader /> : "Create account"}
        </button>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            to="/auth/login"
            className="font-semibold text-navy transition-colors hover:text-burgundy"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
