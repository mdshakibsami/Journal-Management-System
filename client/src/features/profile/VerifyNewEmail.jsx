import { getApiErrorMessage } from "../../utils/apiResponse.js";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaEnvelope } from "react-icons/fa";
import { verifyNewEmail } from "../../api/profile.api";
import AlertModal from "../../components/Shared/AlertModal";
import { useAlert } from "../../hooks/useModals";

export default function VerifyNewEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const email = location.state?.email || "";
  const { alertState, showAlert, closeAlert } = useAlert();

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!token.trim()) {
      showAlert({
        type: "warning",
        title: "Token Required",
        message: "Please enter the verification token",
      });
      return;
    }

    try {
      setLoading(true);
      await verifyNewEmail(token);

      showAlert({
        type: "success",
        title: "Email Verified",
        message: "Your email has been successfully updated!",
      });
      setTimeout(() => navigate("/profile"), 1200);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Verification Failed",
        message: getApiErrorMessage(error, "Invalid or expired token"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-navy-soft p-4 rounded-full">
                <FaEnvelope className="text-navy text-3xl" />
              </div>
            </div>
            <h1 className="text-2xl font-semibold font-serif text-navy">Verify New Email</h1>
            <p className="text-muted text-sm">
              A verification link has been sent to <span className="font-semibold">{email}</span>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label htmlFor="token" className="block text-sm font-medium text-ink mb-2">
                Verification Token
              </label>
              <input
                type="text"
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter the token from your email"
                className="w-full px-4 py-2 border border-line rounded-md focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-navy hover:bg-navy-hover disabled:bg-hairline text-white font-medium py-2 rounded-md transition duration-200"
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </form>

          {/* Help Text */}
          <div className="bg-navy-soft border border-hairline rounded-lg p-4 text-center text-sm text-navy">
            <p>
              Didn't receive the email?{" "}
              <button
                onClick={() => navigate("/profile")}
                className="text-navy hover:text-burgundy font-semibold"
              >
                Go back and try again
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>

    <AlertModal
      isOpen={alertState.isOpen}
      onClose={closeAlert}
      type={alertState.type}
      title={alertState.title}
      message={alertState.message}
    />
  </>
  );
}
