import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import BaseModal from "../../../components/Shared/BaseModal";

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
    <BaseModal
      isOpen
      onClose={onClose}
      title="Change Password"
      size="lg"
    >
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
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
    </BaseModal>
  );
}
