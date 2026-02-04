import { useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaEnvelopeOpenText,
  FaShieldAlt,
  FaUserCheck,
} from "react-icons/fa";

export default function VerifySuccess() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Icon Section */}
        <div className="hidden md:flex flex-col items-center justify-center space-y-8 p-8">
          <div className="relative">
            <div className="h-48 w-48 rounded-full bg-green-100 flex items-center justify-center">
              <FaCheckCircle className="text-9xl text-green-600" />
            </div>
            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-green-200 flex items-center justify-center animate-pulse">
              <FaShieldAlt className="text-4xl text-green-700" />
            </div>
          </div>
          <div className="flex gap-6">
            <div className="flex flex-col items-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-2">
                <FaEnvelopeOpenText className="text-2xl text-green-600" />
              </div>
              <span className="text-xs text-gray-600">Email Verified</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-2">
                <FaUserCheck className="text-2xl text-green-600" />
              </div>
              <span className="text-xs text-gray-600">Account Active</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 md:p-10">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center animate-bounce">
              <FaCheckCircle className="text-5xl text-green-600" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold ibm-plex-sans text-gray-900 mb-3 text-center">
            Verification Successful!
          </h1>

          {/* Subtitle */}
          <p className="text-sm uppercase tracking-wide text-green-700 font-semibold text-center mb-6">
            Welcome to Journal of Nazrul University
          </p>

          {/* Description */}
          <div className="space-y-3 mb-8">
            <p className="text-gray-700 text-center leading-relaxed">
              Your email address has been successfully verified. Your account is
              now fully activated and ready to use.
            </p>
            <p className="text-gray-600 text-sm text-center">
              You can now access all features of your account including
              submitting articles, managing your profile, and collaborating with
              the academic community.
            </p>
          </div>

          {/* Login Button */}
          <button
            onClick={() => navigate("/auth/login")}
            className="btn w-full bg-green-600 hover:bg-green-700 text-white border-none text-lg py-3 h-auto"
          >
            Proceed to Login
          </button>

          {/* Additional Info */}
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800 text-center">
              <strong>Next Steps:</strong> Log in with your credentials to start
              your journey with us.
            </p>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-gray-500 text-center mt-6">
            If you encounter any issues, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
}
