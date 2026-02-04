import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import registerIllustration from "../../../assets/register.svg";
import Loader from "../../../components/Shared/Loader";
import ReCAPTCHA from "react-google-recaptcha";

export default function RegisterPresenter({
  onSubmitRegister,
  loading,
  error,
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

    // if (!captchaToken) {
    //   alert("Please verify captcha");
    //   return;
    // }

    /* 🛡️ Check if password matches confirmPassword */
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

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

  return (
    <div>
      {showVerify ? (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
          <div className="bg-white p-10 rounded-2xl shadow-xl border border-gray-100 text-center max-w-md w-full space-y-6">
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-2xl">
                ✓
              </div>
            </div>
            <h2 className="text-2xl font-semibold ibm-plex-sans text-gray-900">
              Verify your email
            </h2>
            <p className="text-gray-600">
              A verification link has been sent to your email. Please check your
              inbox and confirm your account to continue.
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Go to Home
            </button>
          </div>
        </div>
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="hidden md:flex justify-center">
              <img
                src={registerIllustration}
                alt="Register"
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Create your account
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Start submitting and managing manuscripts
              </p>

              {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex justify-between  gap-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Full name
                    </label>
                    <input
                      type="text"
                      placeholder="Dr. Jane Doe"
                      className="input input-bordered w-full"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Username
                    </label>
                    <input
                      type="text"
                      placeholder="jane_doe"
                      className="input input-bordered w-full"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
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
                      className="input input-bordered w-full pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? (
                        <FaEyeSlash className="w-4 h-4" />
                      ) : (
                        <FaEye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Must include 8+ chars, upper, lower, and a number.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"} // toggle
                      placeholder="••••••••"
                      className="input input-bordered w-full pr-10"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? (
                        <FaEyeSlash className="w-4 h-4" />
                      ) : (
                        <FaEye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                  onChange={(token) => setCaptchaToken(token)}
                />

                <button
                  className="btn w-full bg-green-600 hover:bg-green-700 text-white border-none"
                  disabled={loading}
                >
                  {loading ? <Loader /> : "Create account"}
                </button>
                <p className="text-sm text-gray-600 text-center">
                  Already have an account?{" "}
                  <a
                    href="/auth/login"
                    className="text-green-700 font-semibold hover:text-green-800"
                  >
                    Sign in
                  </a>
                </p>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
