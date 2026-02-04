import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import Loader from "../../../components/Shared/Loader";
import loginIllustration from "../../../assets/login.svg";
import ReCAPTCHA from "react-google-recaptcha";

export default function LoginPresenter({ onSubmit, loading, error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [captchaToken, setCaptchaToken] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const recaptchaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();

    const isEmail = (value) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    let finalEmail = email;
    let finalUsername = username;

    if (!isEmail(email)) {
      finalUsername = email;
      finalEmail = "";
    }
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left side illustration */}
        <div className="hidden md:flex justify-center">
          <img
            src={loginIllustration}
            alt="Login"
            className="max-h-80 w-auto object-contain"
          />
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
          <h2 className="text-2xl font-semibold ibm-plex-sans text-gray-900 mb-2">Sign in</h2>
          <p className="text-sm text-gray-600 mb-6">
            Continue to your Journal Management account
          </p>

          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Email or Username
              </label>
              <input
                type="text"
                placeholder="you@example.com or username"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="input input-bordered w-full pr-10 no-native-password-toggle"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FaEyeSlash className="w-4 h-4" />
                  ) : (
                    <FaEye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* 🆕 CAPTCHA UI */}
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              onChange={(token) => setCaptchaToken(token)}
            />

            <div className="flex items-center justify-between text-sm">
              <Link
                to="/auth/forget-password"
                className="text-red-500 hover:text-green-800"
              >
                Forgot password ?
              </Link>
              <Link
                to="/auth/register"
                className="text-gray-700 font-semibold text-green-700"
              >
                Create account
              </Link>
            </div>

            <button
              className="btn w-full bg-green-600 hover:bg-green-700 text-white border-none"
              disabled={loading}
            >
              {loading ? <Loader /> : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
