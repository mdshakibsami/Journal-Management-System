import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import {
  getProfile,
  profileUpdate,
  changePassword,
  profilePicture,
} from "../../api/profile.api";
import ProfilePresenter from "./ProfilePresenter";

export default function ProfileContainer() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const handleProfileUpdate = async (data) => {
    try {
      setUpdateLoading(true);
      setUpdateError("");
      await profileUpdate(data);
      await handleGetProfile();
      return { success: true };
    } catch (err) {
      const errorMessage =
        getApiErrorMessage(err, "Failed to update profile");
      setUpdateError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleGetProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getProfile();
      setProfile(result.data.data);
    } catch (err) {
      const errorMessage =
        getApiErrorMessage(err, "Failed to load profile");
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    handleGetProfile();
  }, [handleGetProfile]);

  const handleChangePassword = async (data) => {
    try {
      setUpdateLoading(true);
      setUpdateError("");
      await changePassword(data);
      return { success: true };
    } catch (err) {
      const errorMessage =
        getApiErrorMessage(err, "Failed to change password");
      setUpdateError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleProfilePictureUpload = async (formData) => {
    try {
      setUpdateLoading(true);
      setUpdateError("");
      const result = await profilePicture(formData);

      // Optimistically update with returned path if provided
      if (result?.data?.data) {
        setProfile((prev) => ({ ...prev, ...result.data.data }));
      }

      await handleGetProfile(); // Refresh profile data to stay in sync
      return { success: true };
    } catch (err) {
      const errorMessage =
        getApiErrorMessage(err, "Failed to upload picture");
      setUpdateError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <ProfilePresenter
      profile={profile}
      loading={loading}
      error={error}
      onUpdate={handleProfileUpdate}
      onChangePassword={handleChangePassword}
      onUploadPicture={handleProfilePictureUpload}
      updateLoading={updateLoading}
      updateError={updateError}
    />
  );
}
