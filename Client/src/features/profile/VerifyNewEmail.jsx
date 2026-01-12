import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FaCheckCircle, FaEnvelope } from "react-icons/fa";
import axiosApi from "../../api/axios.config";

export default function VerifyNewEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const email = location.state?.email || "";

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!token.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Token Required",
        text: "Please enter the verification token",
        confirmButtonColor: "#16a34a",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
      return;
    }

    try {
      setLoading(true);
      await axiosApi.post(`/profile/new-email-verify/${token}`);
      
      Swal.fire({
        icon: "success",
        title: "Email Verified",
        text: "Your email has been successfully updated!",
        confirmButtonColor: "#16a34a",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      }).then(() => {
        navigate("/profile");
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text: error.response?.data?.message || "Invalid or expired token",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="bg-green-100 p-4 rounded-full">
                <FaEnvelope className="text-green-600 text-3xl" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Verify New Email</h1>
            <p className="text-gray-600 text-sm">
              A verification link has been sent to <span className="font-semibold">{email}</span>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-2">
                Verification Token
              </label>
              <input
                type="text"
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter the token from your email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-2 rounded-lg transition duration-200"
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </form>

          {/* Help Text */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center text-sm text-blue-800">
            <p>
              Didn't receive the email?{" "}
              <button
                onClick={() => navigate("/profile")}
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                Go back and try again
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
