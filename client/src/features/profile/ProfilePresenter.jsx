import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useMemo, useState } from "react";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import { useAlert, useConfirm } from "../../hooks/useModals";
import ProfileHeader from "./components/ProfileHeader";
import ProfileInfoSections from "./components/ProfileInfoSections";
import EditProfileModal from "./components/EditProfileModal";
import ChangePasswordModal from "./components/ChangePasswordModal";
import RoleRequestModal from "./components/RoleRequestModal";
import { getFileUrl, roleRequest } from "../../api/profile.api";

export default function ProfilePresenter({
  profile,
  loading,
  error,
  onUpdate,
  onChangePassword,
  onUploadPicture,
  updateLoading,
  updateError,
}) {
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isRoleRequestOpen, setIsRoleRequestOpen] = useState(false);

  const avatarUrl = useMemo(
    () => getFileUrl(profile?.profileImage),
    [profile?.profileImage],
  );

  const handleRoleRequest = (requestedRole) => {
    showConfirm({
      title: `Request ${
        requestedRole.charAt(0).toUpperCase() + requestedRole.slice(1)
      } Role`,
      message: "Please provide a reason for your role request",
      input: true,
      inputLabel: "Why do you want this role?",
      inputPlaceholder: `Tell us why you want to be a ${requestedRole}`,
      inputType: "textarea",
      inputRequired: true,
      onConfirm: async (reason) => {
        try {
          const response = await roleRequest({ requestedRole, reason });
          if (response.data) {
            showAlert({
              type: "success",
              title: "Role Request Submitted",
              message: `Your request for ${requestedRole} role has been submitted successfully`,
            });
            setIsRoleRequestOpen(false);
          }
        } catch (requestError) {
          showAlert({
            type: "error",
            title: "Request Failed",
            message:
              getApiErrorMessage(requestError, "Failed to submit role request"),
          });
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-navy" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center px-4">
        <div className="alert alert-error max-w-md">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <>
      <div className="min-h-screen bg-paper py-8 px-4">
        <div className="max-w-7xl mx-auto space-y-6">
          <ProfileHeader
            profile={profile}
            avatarUrl={avatarUrl}
            onEdit={() => setIsEditOpen(true)}
            onUploadPicture={onUploadPicture}
            showAlert={showAlert}
          />
          <ProfileInfoSections
            profile={profile}
            onOpenPassword={() => setIsPasswordOpen(true)}
            onOpenRoleRequest={() => setIsRoleRequestOpen(true)}
          />
        </div>

        {isEditOpen && (
          <EditProfileModal
            profile={profile}
            onClose={() => setIsEditOpen(false)}
            onUpdate={onUpdate}
            updateLoading={updateLoading}
            updateError={updateError}
            showAlert={showAlert}
          />
        )}

        {isPasswordOpen && (
          <ChangePasswordModal
            onClose={() => setIsPasswordOpen(false)}
            onChangePassword={onChangePassword}
            showAlert={showAlert}
          />
        )}

        {isRoleRequestOpen && (
          <RoleRequestModal
            profile={profile}
            onClose={() => setIsRoleRequestOpen(false)}
            onRequestRole={handleRoleRequest}
          />
        )}
      </div>

      <AlertModal
        isOpen={alertState.isOpen}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        onClose={closeAlert}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        input={confirmState.input}
        inputLabel={confirmState.inputLabel}
        inputPlaceholder={confirmState.inputPlaceholder}
        inputType={confirmState.inputType}
        inputRequired={confirmState.inputRequired}
        inputDefaultValue={confirmState.inputDefaultValue}
        onConfirm={confirmState.onConfirm}
        onClose={closeConfirm}
      />
    </>
  );
}
