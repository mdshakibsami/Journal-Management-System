import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import LoginPresenter from "./LoginPresenter";
import { useAuth } from "../../../hooks/useAuth";
import { Navigate, useNavigate, useLocation } from "react-router";
import AlertModal from "../../../components/Shared/AlertModal";
import { useAlert } from "../../../hooks/useModals";

export default function LoginContainer() {
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { alertState, showAlert, closeAlert } = useAlert();

  // Get the redirect path from state (set by PrivateRoute) or default to home
  const from = location.state?.from?.pathname || "/";

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (formData) => {
    try {
      if (!formData.captchaToken) {
        showAlert({
          type: "error",
          title: "Captcha required",
          message: "Please verify captcha.",
        });
        return;
      }

      /* formData এখন captchaToken সহ আসছে */
      await login(formData);

      // Redirect to the original intended page or home
      navigate(from, { replace: true });
    } catch (err) {
      const errorMessage =
        getApiErrorMessage(err, "Invalid credentials");

      console.error("Login error in container:", errorMessage);
      showAlert({
        type: "error",
        title: "Login failed",
        message: errorMessage,
      });
    }
  };

  return (
    <>
      <LoginPresenter onSubmit={handleSubmit} loading={loading} />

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
