import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Loader from "../../../components/Shared/Loader";
import ReCAPTCHA from "react-google-recaptcha";
import AuthShell from "../AuthShell";
import { EMAIL_PATTERN } from "../../../constants/validation";

export default function LoginPresenter({ onSubmit, loading }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const recaptchaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    const isEmail = (value) => EMAIL_PATTERN.test(value);
    const finalEmail = isEmail(email) ? email : "";
    const finalUsername = isEmail(email) ? "" : email;

    onSubmit({
      email: finalEmail,
      username: finalUsername,
      password,
      captchaToken,
    });
    recaptchaRef.current.reset();
    setCaptchaToken(null);
  };

  return (
    <AuthShell
      eyebrow="Editorial Workspace"
      title="Sign in to your account"
      subtitle="Access your manuscripts, reviews, and editorial responsibilities."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="login-identifier" className="text-sm font-medium text-navy">
            Email or Username
          </label>
          <input
            id="login-identifier"
            type="text"
            placeholder="you@example.com or username"
            className="input input-bordered w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="text-sm font-medium text-navy">
              Password
            </label>
            <Link
              to="/auth/forget-password"
              className="text-xs font-medium text-muted transition-colors hover:text-burgundy"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="input input-bordered w-full pr-10 no-native-password-toggle"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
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
          {loading ? <Loader /> : "Sign in"}
        </button>

        <p className="text-center text-sm text-muted">
          New to the journal?{" "}
          <Link
            to="/auth/register"
            className="font-semibold text-navy transition-colors hover:text-burgundy"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
