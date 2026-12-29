import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import { registerApi } from "../../../api/auth.api";
import { useState } from "react";
import RegisterPresenter from "./RegisterPresenter";
import { useAuth } from "../../../hooks/useAuth";
import { Navigate } from "react-router";
import AlertModal from "../../../components/Shared/AlertModal";
import { useAlert } from "../../../hooks/useModals";

export default function RegisterContainer() {
  const [loading, setLoading] = useState(false);
  const [showVerify, setShowVerify] = useState(false);
  const { user } = useAuth();
  const { alertState, showAlert, closeAlert } = useAlert();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (formData) => {
    try {
      if (
        !formData.name ||
        !formData.username ||
        !formData.email ||
        !formData.password
      ) {
        showAlert({
          type: "error",
          title: "Missing fields",
          message: "All fields are required.",
        });
        return;
      }

      /* 🛡️ Check password match */
      if (formData.password !== formData.confirmPassword) {
        showAlert({
          type: "error",
          title: "Password mismatch",
          message: "Passwords do not match.",
        });
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        showAlert({
          type: "error",
          title: "Invalid email",
          message: "Please enter a valid email address.",
        });
        return;
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        showAlert({
          type: "error",
          title: "Weak password",
          message:
            "Password must be at least 8 characters long and contain at least 1 uppercase letter, 1 lowercase letter, and 1 number.",
        });
        return;
      }

      if (!formData.captchaToken) {
        showAlert({
          type: "error",
          title: "Captcha required",
          message: "Please verify captcha.",
        });
        return;
      }

      setLoading(true);
      await registerApi(formData); // captchaToken sent to backend
      setShowVerify(true);
    } catch (err) {
      showAlert({
        type: "error",
        title: "Registration failed",
        message: getApiErrorMessage(err, "Registration failed."),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <RegisterPresenter
        onSubmitRegister={handleSubmit}
        loading={loading}
        showVerify={showVerify}
      />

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
