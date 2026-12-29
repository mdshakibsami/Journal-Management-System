import { useState } from "react";
import { FaEye, FaEyeSlash, FaTimes } from "react-icons/fa";

const initialPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePasswordModal({
  onClose,
  onChangePassword,
  showAlert,
}) {
  const [passwordForm, setPasswordForm] = useState(initialPasswords);
  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const updateField = (field) => (e) => {
    setPasswordForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const toggleVisibility = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showAlert({
        type: "error",
        title: "Password Mismatch",
        message: "New password and confirm password do not match",
      });
      return;
    }

    const result = await onChangePassword({
      oldPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
    if (result.success) {
      showAlert({
        type: "success",
        title: "Password Changed",
        message: "Your password has been changed successfully",
      });
      onClose();
    } else {
      showAlert({
        type: "error",
        title: "Password Change Failed",
        message: result.message || "Failed to change password",
      });
    }
  };

  const fields = [
    { key: "currentPassword", label: "Current Password" },
    { key: "newPassword", label: "New Password" },
    { key: "confirmPassword", label: "Confirm New Password" },
  ];

  return (
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="border border-hairline bg-white rounded-lg shadow-none w-full max-w-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-xl font-semibold text-navy">
            Change Password
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-navy-soft rounded-lg"
          >
            <FaTimes className="w-5 h-5 text-muted" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {fields.map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-medium text-ink">
                {label}
              </label>
              <div className="relative">
                <input
                  type={showPasswords[key] ? "text" : "password"}
                  value={passwordForm[key]}
                  onChange={updateField(key)}
                  className="input input-bordered w-full pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => toggleVisibility(key)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted hover:text-navy"
                >
                  {showPasswords[key] ? (
                    <FaEyeSlash className="w-4 h-4" />
                  ) : (
                    <FaEye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {key === "confirmPassword" &&
                passwordForm.confirmPassword &&
                passwordForm.newPassword !==
                  passwordForm.confirmPassword && (
                  <p className="text-xs text-burgundy">
                    Passwords do not match
                  </p>
                )}
            </div>
          ))}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              className="btn bg-navy hover:bg-navy-hover text-white border-none"
              disabled={
                passwordForm.newPassword !== passwordForm.confirmPassword
              }
            >
              Update Password
            </button>
          </div>
          <p className="text-xs text-muted">
            Use at least 8 characters with upper, lower, and a number.
          </p>
        </form>
      </div>
    </div>
  );
}
