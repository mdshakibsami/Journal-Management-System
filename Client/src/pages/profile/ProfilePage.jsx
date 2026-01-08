/**
 * Profile Page
 * User profile view and edit
 */

import { useState, useEffect } from "react";
import {
  HiUser,
  HiMail,
  HiPhone,
  HiAcademicCap,
  HiPencil,
  HiCamera,
  HiSave,
  HiX,
} from "react-icons/hi";
import toast from "react-hot-toast";
import {
  Card,
  Button,
  Input,
  Textarea,
  Avatar,
  Spinner,
  Alert,
} from "../../components/common";
import { useAuth } from "../../context/AuthContext";
// TODO: Uncomment when backend is ready
// import { updateProfile, uploadAvatar } from '../../services/profileService';

/**
 * ProfilePage Component
 */
const ProfilePage = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  // const [isLoading, setIsLoading] = useState(false); // Enable when fetching profile data
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    phone: "",
    affiliation: "",
    department: "",
    bio: "",
    orcid: "",
    googleScholar: "",
    researchInterests: "",
  });

  // Load user data
  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        affiliation: user.affiliation || "",
        department: user.department || "",
        bio: user.bio || "",
        orcid: user.orcid || "",
        googleScholar: user.googleScholar || "",
        researchInterests: user.researchInterests || "",
      });
    }
  }, [user]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle save
  const handleSave = async () => {
    try {
      setIsSaving(true);

      // TODO: Replace with actual API call
      // const response = await updateProfile(profileData);
      // updateUser(response.data);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Profile updated successfully");
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    // Reset to original data
    if (user) {
      setProfileData({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        affiliation: user.affiliation || "",
        department: user.department || "",
        bio: user.bio || "",
        orcid: user.orcid || "",
        googleScholar: user.googleScholar || "",
        researchInterests: user.researchInterests || "",
      });
    }
    setIsEditing(false);
  };

  // Handle avatar upload
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    try {
      // TODO: Replace with actual API call
      // const response = await uploadAvatar(file);
      // updateUser({ avatar: response.data.avatarUrl });

      toast.success("Avatar updated successfully");
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast.error("Failed to upload avatar");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile</h1>
          <p className="text-gray-600">
            Manage your personal information and public profile.
          </p>
        </div>
        {!isEditing ? (
          <Button variant="primary" onClick={() => setIsEditing(true)}>
            <HiPencil className="h-5 w-5 mr-2" />
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
            >
              <HiX className="h-5 w-5 mr-2" />
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              <HiSave className="h-5 w-5 mr-2" />
              Save Changes
            </Button>
          </div>
        )}
      </div>

      {/* Avatar Section */}
      <Card className="mb-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <Avatar src={user?.avatar} name={user?.fullName} size="xl" />
            {isEditing && (
              <label className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                <HiCamera className="h-4 w-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {profileData.fullName || "Your Name"}
            </h2>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-sm text-blue-600 capitalize mt-1">
              {user?.role}
            </p>
          </div>
        </div>
      </Card>

      {/* Personal Information */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <HiUser className="h-5 w-5 text-gray-400" />
          Personal Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            name="fullName"
            value={profileData.fullName}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="Enter your full name"
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={profileData.email}
            disabled={true}
            helperText="Email cannot be changed"
          />
          <Input
            label="Phone"
            name="phone"
            value={profileData.phone}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="+880 1XX XXXX XXX"
          />
        </div>
      </Card>

      {/* Academic Information */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <HiAcademicCap className="h-5 w-5 text-gray-400" />
          Academic Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Affiliation"
            name="affiliation"
            value={profileData.affiliation}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="e.g., Jatiya Kabi Kazi Nazrul Islam University"
          />
          <Input
            label="Department"
            name="department"
            value={profileData.department}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="e.g., Department of Computer Science"
          />
          <Input
            label="ORCID"
            name="orcid"
            value={profileData.orcid}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="0000-0000-0000-0000"
            className="md:col-span-2"
          />
          <Input
            label="Google Scholar URL"
            name="googleScholar"
            value={profileData.googleScholar}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="https://scholar.google.com/..."
            className="md:col-span-2"
          />
        </div>

        <div className="mt-4">
          <Textarea
            label="Research Interests"
            name="researchInterests"
            value={profileData.researchInterests}
            onChange={handleChange}
            disabled={!isEditing}
            placeholder="List your research interests and areas of expertise..."
            rows={3}
          />
        </div>
      </Card>

      {/* Bio */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Bio</h2>
        <Textarea
          name="bio"
          value={profileData.bio}
          onChange={handleChange}
          disabled={!isEditing}
          placeholder="Write a brief bio about yourself..."
          rows={5}
        />
        {isEditing && (
          <p className="text-sm text-gray-500 mt-2">
            This bio will be displayed on your public profile and published
            articles.
          </p>
        )}
      </Card>
    </div>
  );
};

export default ProfilePage;
