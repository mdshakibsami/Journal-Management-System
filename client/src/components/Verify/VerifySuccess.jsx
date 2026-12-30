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
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Icon Section */}
        <div className="hidden md:flex flex-col items-center justify-center space-y-8 p-5 sm:p-6">
          <div className="relative">
            <div className="h-48 w-48 rounded-full bg-navy-soft flex items-center justify-center">
              <FaCheckCircle className="text-9xl text-navy" />
            </div>
            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-hairline flex items-center justify-center">
              <FaShieldAlt className="text-4xl text-navy" />
            </div>
          </div>
          <div className="flex gap-6">
            <div className="flex flex-col items-center">
              <div className="h-16 w-16 rounded-full bg-navy-soft flex items-center justify-center mb-2">
                <FaEnvelopeOpenText className="text-2xl text-navy" />
              </div>
              <span className="text-xs text-muted">Email Verified</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-16 w-16 rounded-full bg-navy-soft flex items-center justify-center mb-2">
                <FaUserCheck className="text-2xl text-navy" />
              </div>
              <span className="text-xs text-muted">Account Active</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 rounded-full bg-navy-soft flex items-center justify-center">
              <FaCheckCircle className="text-5xl text-navy" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-semibold font-serif text-navy mb-3 text-center">
            Verification Successful!
          </h1>

          {/* Subtitle */}
          <p className="text-sm uppercase tracking-wide text-navy font-semibold text-center mb-6">
            Welcome to Journal of Nazrul University
          </p>

          {/* Description */}
          <div className="space-y-3 mb-8">
            <p className="text-ink text-center leading-relaxed">
              Your email address has been successfully verified. Your account is
              now fully activated and ready to use.
            </p>
            <p className="text-muted text-sm text-center">
              You can now access all features of your account including
              submitting articles, managing your profile, and collaborating with
              the academic community.
            </p>
          </div>

          {/* Login Button */}
          <button
            onClick={() => navigate("/auth/login")}
            className="btn w-full bg-navy hover:bg-navy-hover text-white border-none text-lg py-3 h-auto"
          >
            Proceed to Login
          </button>

          {/* Additional Info */}
          <div className="mt-6 p-4 bg-navy-soft border border-hairline rounded-lg">
            <p className="text-sm text-navy text-center">
              <strong>Next Steps:</strong> Log in with your credentials to start
              your journey with us.
            </p>
          </div>

          {/* Footer Note */}
          <p className="text-xs text-muted text-center mt-6">
            If you encounter any issues, please contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
}
