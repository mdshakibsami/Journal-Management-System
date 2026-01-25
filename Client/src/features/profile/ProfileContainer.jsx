import { useEffect, useState } from "react";
import {
  getProfile,
  profileUpdate,
  changePassword,
  profilePicture,
} from "../../api/profile.api";
import ProfilePresenter from "./ProfilePresenter";
import { ENV } from "../../utils/env";

export default function ProfileContainer() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    handleGetProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProfileUpdate = async (data) => {
    try {
      setUpdateLoading(true);
      setUpdateError("");
      const result = await profileUpdate(data);
      setProfile(result.data.data);
      await handleGetProfile(); // Refresh profile data
      return { success: true };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update profile";
      setUpdateError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleGetProfile = async () => {
    try {
      setLoading(true);
      setError("");
      const result = await getProfile();
      setProfile(result.data.data);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to load profile";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (data) => {
    try {
      setUpdateLoading(true);
      setUpdateError("");
      await changePassword(data);
      return { success: true };
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to change password";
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
        err.response?.data?.message || "Failed to upload picture";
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
