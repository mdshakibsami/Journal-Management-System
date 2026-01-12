import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaUser,
  FaEnvelope,
  FaCalendar,
  FaClock,
  FaCheckCircle,
  FaTimes,
  FaPlus,
  FaLock,
  FaEnvelopeOpenText,
  FaCamera,
  FaUserPlus,
  FaSignOutAlt,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { FiEdit2, FiExternalLink } from "react-icons/fi";
import { SiGooglescholar, SiLinkedin, SiResearchgate } from "react-icons/si";
import { BsGlobe } from "react-icons/bs";
import Loader from "../../components/Shared/Loader";
import { useAuth } from "../../context/AuthContext";
import profileCover from "../../assets/profileCover.jpg";
import { roleRequest, emailChangeRequest } from "../../api/profile.api";
import { ENV } from "../../utils/env";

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
  const { logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isRoleRequestModalOpen, setIsRoleRequestModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    organization: "",
    ORCID: "",
    bio: "",
    expertise: [],
    socialLinks: {
      linkedin: "",
      googleScholar: "",
      researchGate: "",
      personalWebsite: "",
    },
  });
  const [newExpertise, setNewExpertise] = useState("");
  const [emailForm, setEmailForm] = useState({ newEmail: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const avatarUrl = useMemo(() => {
    const image = profile?.profileImage;
    if (!image) return null;
    if (/^https?:\/\//i.test(image)) return image;

    const backendUrl = ENV?.BACKEND_URL || "";
    const normalized = image.replace(/^\//, "");
    const base = backendUrl.replace(/\/$/, "");
    return base ? `${base}/${normalized}` : `/${normalized}`;
  }, [profile?.profileImage]);

  const openModal = () => {
    setFormData({
      name: profile.name || "",
      username: profile.username || "",
      organization: profile.organization || "",
      ORCID: profile.ORCID || "",
      bio: profile.bio || "",
      expertise: profile.expertise || [],
      socialLinks: {
        linkedin: profile.socialLinks?.linkedin || "",
        googleScholar: profile.socialLinks?.googleScholar || "",
        researchGate: profile.socialLinks?.researchGate || "",
        personalWebsite: profile.socialLinks?.personalWebsite || "",
      },
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setNewExpertise("");
  };

  const openEmailModal = () => {
    setEmailForm({ newEmail: profile.email || "" });
    setIsEmailModalOpen(true);
  };

  const closeEmailModal = () => setIsEmailModalOpen(false);

  const openPasswordModal = () => {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowPasswords({
      currentPassword: false,
      newPassword: false,
      confirmPassword: false,
    });
    setIsPasswordModalOpen(true);
  };

  const closePasswordModal = () => setIsPasswordModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSocialLinkChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [name]: value,
      },
    }));
  };

  const addExpertise = () => {
    if (
      newExpertise.trim() &&
      !formData.expertise.includes(newExpertise.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        expertise: [...prev.expertise, newExpertise.trim()],
      }));
      setNewExpertise("");
    }
  };

  const removeExpertise = (index) => {
    setFormData((prev) => ({
      ...prev,
      expertise: prev.expertise.filter((_, i) => i !== index),
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const result = await onUpdate(formData);
    if (result.success) {
      Swal.fire({
        icon: "success",
        title: "Profile Updated",
        text: "Your profile has been updated successfully",
        confirmButtonColor: "#16a34a",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
      closeModal();
    } else {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: result.message || "Failed to update profile",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!emailForm.newEmail || emailForm.newEmail === profile.email) {
        Swal.fire({
          icon: "warning",
          title: "Invalid Email",
          text: "Please provide a different email address",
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

      const response = await emailChangeRequest(emailForm.newEmail);
      
      if (response.data) {
        Swal.fire({
          icon: "success",
          title: "Verification Email Sent",
          text: "A verification link has been sent to your new email address",
          confirmButtonColor: "#16a34a",
          customClass: {
            popup: "rounded-lg shadow-md",
            title: "text-lg font-semibold",
            htmlContainer: "text-sm",
            confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
          },
          padding: "1.5rem",
        }).then(() => {
          closeEmailModal();
          navigate("/profile/verify-new-email", { 
            state: { email: emailForm.newEmail } 
          });
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || error.message || "Failed to change email",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      Swal.fire({
        icon: "error",
        title: "Password Mismatch",
        text: "New password and confirm password do not match",
        confirmButtonColor: "#dc2626",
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
    const result = await onChangePassword({
      oldPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
    if (result.success) {
      Swal.fire({
        icon: "success",
        title: "Password Changed",
        text: "Your password has been changed successfully",
        confirmButtonColor: "#16a34a",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
      closePasswordModal();
    } else {
      Swal.fire({
        icon: "error",
        title: "Password Change Failed",
        text: result.message || "Failed to change password",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    }
  };

  const openRoleRequestModal = () => setIsRoleRequestModalOpen(true);
  const closeRoleRequestModal = () => setIsRoleRequestModalOpen(false);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to logout from your account?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-lg shadow-md",
        title: "text-lg font-semibold",
        htmlContainer: "text-sm",
        confirmButton: "px-4 py-2 text-sm font-medium rounded-md",
        cancelButton: "px-4 py-2 text-sm font-medium rounded-md",
      },
      padding: "1.5rem",
    });

    if (result.isConfirmed) {
      logout();
      Swal.fire({
        icon: "success",
        title: "Logged Out",
        text: "You have been successfully logged out",
        confirmButtonColor: "#16a34a",
        timer: 1500,
        showConfirmButton: false,
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
        },
        padding: "1.5rem",
      });
      setTimeout(() => {
        navigate("/");
      }, 1500);
    }
  };

  const handleRoleRequest = async (requestedRole) => {
    try {
      const { value: reason } = await Swal.fire({
        title: `Request ${
          requestedRole.charAt(0).toUpperCase() + requestedRole.slice(1)
        } Role`,
        input: "textarea",
        inputLabel: "Why do you want this role?",
        inputPlaceholder: "Tell us why you want to be a " + requestedRole,
        inputAttributes: {
          "aria-label": "Tell us your reason",
        },
        showCancelButton: true,
        confirmButtonColor: "#16a34a",
        cancelButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-4 py-2 text-sm font-medium rounded-md",
          cancelButton: "px-4 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });

      if (reason === undefined) return; // User cancelled

      if (!reason || reason.trim() === "") {
        Swal.fire({
          icon: "error",
          title: "Reason Required",
          text: "Please provide a reason for your role request",
          confirmButtonColor: "#dc2626",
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

      // Call roleRequest API
      const response = await roleRequest({
        requestedRole,
        reason,
      });

      if (response.data) {
        Swal.fire({
          icon: "success",
          title: "Role Request Submitted",
          text: `Your request for ${requestedRole} role has been submitted successfully`,
          confirmButtonColor: "#16a34a",
          customClass: {
            popup: "rounded-lg shadow-md",
            title: "text-lg font-semibold",
            htmlContainer: "text-sm",
            confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
          },
          padding: "1.5rem",
        });
        closeRoleRequestModal();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Request Failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Failed to submit role request",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    }
  };

  const handleProfilePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    const result = await onUploadPicture(formData);
    if (result.success) {
      Swal.fire({
        icon: "success",
        title: "Picture Updated",
        text: "Your profile picture has been updated successfully",
        confirmButtonColor: "#16a34a",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Upload Failed",
        text: result.message || "Failed to upload picture",
        confirmButtonColor: "#dc2626",
        customClass: {
          popup: "rounded-lg shadow-md",
          title: "text-lg font-semibold",
          htmlContainer: "text-sm",
          confirmButton: "px-6 py-2 text-sm font-medium rounded-md",
        },
        padding: "1.5rem",
      });
    }
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 flex items-center justify-center px-4">
        <div className="alert alert-error max-w-md">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const socialIcons = {
    googleScholar: <SiGooglescholar className="w-5 h-5" />,
    linkedin: <SiLinkedin className="w-5 h-5" />,
    researchGate: <SiResearchgate className="w-5 h-5" />,
    personalWebsite: <BsGlobe className="w-5 h-5" />,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Card - Profile Overview */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="relative h-32 md:h-40">
            <img
              src={profileCover}
              alt="Profile cover"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="px-4 md:px-8 py-2 mt-2 md:pt-0">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between  gap-6">
              {/* Avatar & Info */}
              <div className="flex flex-col items-center sm:flex-row sm:items-end gap-4 md:-mt-20 w-full sm:w-auto">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 md:w-36 md:h-36 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-200">
                    {profile.profileImage ? (
                      <img
                        src={avatarUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-green-100 text-green-700 text-4xl md:text-5xl font-bold">
                        {profile.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={handleProfilePictureClick}
                    className="absolute bottom-1 right-1 bg-green-600 hover:bg-green-700 text-white p-2.5 rounded-full shadow-lg transition"
                    title="Change profile picture"
                  >
                    <FaCamera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="hidden"
                  />
                </div>
                <div className="text-center sm:text-left sm:pb-2">
                  <h1 className="text-2xl mt-20 md:text-3xl font-bold text-gray-900 flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                    {profile.name}
                    {profile.isVerified && (
                      <span className="inline-flex mt-1 items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium whitespace-nowrap">
                        <FaCheckCircle className="w-4 h-4" />
                        Verified
                      </span>
                    )}
                  </h1>
                  <div className="flex gap-2">
                    <span className="badge mt-1 badge-lg bg-green-600 text-white border-none capitalize">
                      {profile.role}
                    </span>
                    <p className="text-gray-600 mt-1 text-base">
                      @{profile.username}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                    {profile.isBanned && (
                      <span className="badge badge-lg badge-error text-white">
                        Banned
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center md:justify-end gap-2 w-full sm:w-auto sm:pb-2">
                <button
                  onClick={openModal}
                  className="btn bg-green-600 hover:bg-green-700 text-white border-none btn-sm md:btn-md"
                >
                  <FiEdit2 className="w-4 h-4" />
                  Update Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bio Section */}
            {profile.bio && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  About
                </h2>
                <p className="text-gray-700 text-justify font-semibold leading-relaxed">
                  {profile.bio}
                </p>
              </div>
            )}

            {/* Expertise */}
            {profile.expertise && profile.expertise.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Areas of Expertise
                </h2>
                <div className="flex flex-wrap gap-2">
                  {profile.expertise.map((skill, index) => (
                    <span
                      key={index}
                      className="badge badge-lg bg-green-100 text-green-700 border-green-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Professional Info */}
            {(profile.organization || profile.ORCID) && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FaUser className="text-green-600" />
                  Professional Information
                </h2>
                <div className="space-y-3">
                  {profile.organization && (
                    <div>
                      <p className="text-sm text-gray-500">Organization</p>
                      <p className="text-gray-900 font-medium">
                        {profile.organization}
                      </p>
                    </div>
                  )}
                  {profile.ORCID && (
                    <div>
                      <p className="text-sm text-gray-500">ORCID</p>
                      <p className="text-gray-900 font-medium">
                        {profile.ORCID}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Activity & Stats */}
          <div className=" lg:col-span-2 space-y-6">
            {/* Social Links */}
            {profile.socialLinks &&
              Object.values(profile.socialLinks).some((link) => link) && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Social & Research Links
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.socialLinks.googleScholar && (
                      <a
                        href={profile.socialLinks.googleScholar}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-500 hover:bg-green-50 transition"
                      >
                        {socialIcons.googleScholar}
                        <span className="text-gray-700 font-medium">
                          Google Scholar
                        </span>
                        <FiExternalLink className="ml-auto text-gray-400" />
                      </a>
                    )}
                    {profile.socialLinks.linkedin && (
                      <a
                        href={profile.socialLinks.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-500 hover:bg-green-50 transition"
                      >
                        {socialIcons.linkedin}
                        <span className="text-gray-700 font-medium">
                          LinkedIn
                        </span>
                        <FiExternalLink className="ml-auto text-gray-400" />
                      </a>
                    )}
                    {profile.socialLinks.researchGate && (
                      <a
                        href={profile.socialLinks.researchGate}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-500 hover:bg-green-50 transition"
                      >
                        {socialIcons.researchGate}
                        <span className="text-gray-700 font-medium">
                          ResearchGate
                        </span>
                        <FiExternalLink className="ml-auto text-gray-400" />
                      </a>
                    )}
                    {profile.socialLinks.personalWebsite && (
                      <a
                        href={profile.socialLinks.personalWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-500 hover:bg-green-50 transition"
                      >
                        {socialIcons.personalWebsite}
                        <span className="text-gray-700 font-medium">
                          Personal Website
                        </span>
                        <FiExternalLink className="ml-auto text-gray-400" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FaEnvelope className="text-green-600" />
                Contact Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-700">
                  <FaEnvelope className="text-gray-400 w-5 h-5" />
                  <span>{profile.email}</span>
                </div>
              </div>
            </div>
            {/* Account Activity */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Account Activity
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaCalendar className="w-4 h-4" />
                    <span>Member Since</span>
                  </div>
                  <p className="text-gray-900 font-medium ml-6">
                    {formatDate(profile.createdAt)}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <FaClock className="w-4 h-4" />
                    <span>Last Login</span>
                  </div>
                  <p className="text-gray-900 font-medium ml-6">
                    {formatDateTime(profile.lastLogin)}
                  </p>
                </div>
              </div>
            </div>

            {/* Role Request Status */}
            {profile.roleRequest && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Role Request Status
                </h2>
                <div
                  className={`p-4 rounded-lg border-2 ${
                    profile.roleRequest.status === "pending"
                      ? "bg-yellow-50 border-yellow-300"
                      : profile.roleRequest.status === "approved"
                      ? "bg-green-50 border-green-300"
                      : "bg-red-50 border-red-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-semibold capitalize">
                      {profile.roleRequest.requestedRole}
                    </span>
                    <span
                      className={`badge badge-lg ${
                        profile.roleRequest.status === "pending"
                          ? "badge-warning"
                          : profile.roleRequest.status === "approved"
                          ? "badge-success"
                          : "badge-error"
                      } text-white`}
                    >
                      {profile.roleRequest.status}
                    </span>
                  </div>
                  {profile.roleRequest.reason && (
                    <p className="text-sm text-gray-700 mt-2">
                      <span className="font-medium">Reason:</span>{" "}
                      {profile.roleRequest.reason}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    Requested on {formatDate(profile.roleRequest.requestedAt)}
                  </p>
                  {profile.roleRequest.reviewedAt && (
                    <p className="text-xs text-gray-500">
                      Reviewed on {formatDate(profile.roleRequest.reviewedAt)}
                    </p>
                  )}
                </div>
              </div>
            )}
            {/* Account Actions */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Account Actions
              </h2>
              <div className="space-y-3">
                <button
                  onClick={openEmailModal}
                  className="btn btn-outline border-green-600 text-green-700 hover:bg-green-50 w-full justify-start"
                >
                  <FaEnvelopeOpenText className="w-4 h-4" />
                  Change Email
                </button>
                <button
                  onClick={openPasswordModal}
                  className="btn btn-outline border-green-600 text-green-700 hover:bg-green-50 w-full justify-start"
                >
                  <FaLock className="w-4 h-4" />
                  Change Password
                </button>
                <button
                  onClick={openRoleRequestModal}
                  className="btn btn-outline border-green-600 text-green-700 hover:bg-green-50 w-full justify-start"
                >
                  <FaUserPlus className="w-4 h-4" />
                  Request Role Change
                </button>
                <button
                  onClick={handleLogout}
                  className="btn btn-outline border-red-600 text-red-700 hover:bg-red-50 w-full justify-start"
                >
                  <FaSignOutAlt className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-semibold text-gray-900">
                Edit Profile
              </h3>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <FaTimes className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-6">
              {updateError && (
                <div className="alert alert-error">
                  <span>{updateError}</span>
                </div>
              )}

              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 text-lg border-b pb-2">
                  Basic Information
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="input input-bordered w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Username *
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      className="input input-bordered w-full"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Organization
                    </label>
                    <input
                      type="text"
                      name="organization"
                      value={formData.organization}
                      onChange={handleInputChange}
                      className="input input-bordered w-full"
                      placeholder="University or Institution"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      ORCID
                    </label>
                    <input
                      type="text"
                      name="ORCID"
                      value={formData.ORCID}
                      onChange={handleInputChange}
                      className="input input-bordered w-full"
                      placeholder="0000-0000-0000-0000"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    className="textarea textarea-bordered w-full"
                    rows="3"
                    maxLength="1000"
                    placeholder="Tell us about yourself..."
                  />
                  <p className="text-xs text-gray-500">
                    {formData.bio.length}/1000 characters
                  </p>
                </div>
              </div>

              {/* Expertise */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 text-lg border-b pb-2">
                  Areas of Expertise
                </h4>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newExpertise}
                    onChange={(e) => setNewExpertise(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && (e.preventDefault(), addExpertise())
                    }
                    className="input input-bordered flex-1"
                    placeholder="Add expertise area (e.g., Machine Learning)"
                  />
                  <button
                    type="button"
                    onClick={addExpertise}
                    className="btn bg-green-600 hover:bg-green-700 text-white border-none"
                  >
                    <FaPlus />
                  </button>
                </div>

                {formData.expertise.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.expertise.map((skill, index) => (
                      <span
                        key={index}
                        className="badge badge-lg bg-green-100 text-green-700 border-green-200 gap-2"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeExpertise(index)}
                          className="hover:text-red-600"
                        >
                          <FaTimes className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 text-lg border-b pb-2">
                  Social & Research Links
                </h4>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <SiLinkedin className="text-blue-600" />
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="linkedin"
                      value={formData.socialLinks.linkedin}
                      onChange={handleSocialLinkChange}
                      className="input input-bordered w-full"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <SiGooglescholar className="text-blue-500" />
                      Google Scholar
                    </label>
                    <input
                      type="url"
                      name="googleScholar"
                      value={formData.socialLinks.googleScholar}
                      onChange={handleSocialLinkChange}
                      className="input input-bordered w-full"
                      placeholder="https://scholar.google.com/citations?user=..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <SiResearchgate className="text-teal-600" />
                      ResearchGate
                    </label>
                    <input
                      type="url"
                      name="researchGate"
                      value={formData.socialLinks.researchGate}
                      onChange={handleSocialLinkChange}
                      className="input input-bordered w-full"
                      placeholder="https://researchgate.net/profile/..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <BsGlobe className="text-gray-600" />
                      Personal Website
                    </label>
                    <input
                      type="url"
                      name="personalWebsite"
                      value={formData.socialLinks.personalWebsite}
                      onChange={handleSocialLinkChange}
                      className="input input-bordered w-full"
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn btn-outline"
                  disabled={updateLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-green-600 hover:bg-green-700 text-white border-none"
                  disabled={updateLoading}
                >
                  {updateLoading ? <Loader /> : "Update Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Email Modal */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-xl font-semibold text-gray-900">
                Change Email
              </h3>
              <button
                onClick={closeEmailModal}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <FaTimes className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleEmailSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  New Email
                </label>
                <input
                  type="email"
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm({ newEmail: e.target.value })}
                  className="input input-bordered w-full"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEmailModal}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-green-600 hover:bg-green-700 text-white border-none"
                >
                  Update Email
                </button>
              </div>
              <p className="text-xs text-gray-500">
                We will send a verification link to your new email.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-xl font-semibold text-gray-900">
                Change Password
              </h3>
              <button
                onClick={closePasswordModal}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <FaTimes className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.currentPassword ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    className="input input-bordered w-full pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        currentPassword: !prev.currentPassword,
                      }))
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.currentPassword ? (
                      <FaEyeSlash className="w-4 h-4" />
                    ) : (
                      <FaEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.newPassword ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    className="input input-bordered w-full pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        newPassword: !prev.newPassword,
                      }))
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.newPassword ? (
                      <FaEyeSlash className="w-4 h-4" />
                    ) : (
                      <FaEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirmPassword ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className="input input-bordered w-full pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPasswords((prev) => ({
                        ...prev,
                        confirmPassword: !prev.confirmPassword,
                      }))
                    }
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPasswords.confirmPassword ? (
                      <FaEyeSlash className="w-4 h-4" />
                    ) : (
                      <FaEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordForm.confirmPassword &&
                  passwordForm.newPassword !== passwordForm.confirmPassword && (
                    <p className="text-xs text-red-600">
                      Passwords do not match
                    </p>
                  )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-green-600 hover:bg-green-700 text-white border-none"
                  disabled={
                    passwordForm.newPassword !== passwordForm.confirmPassword
                  }
                >
                  Update Password
                </button>
              </div>
              <p className="text-xs text-gray-500">
                Use at least 8 characters with upper, lower, and a number.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Role Request Modal */}
      {isRoleRequestModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="text-xl font-semibold text-gray-900">
                Request Role Change
              </h3>
              <button
                onClick={closeRoleRequestModal}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <FaTimes className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {profile.roleRequest &&
              profile.roleRequest.status === "pending" ? (
                <div className="alert alert-warning">
                  <span>
                    You already have a pending role request for{" "}
                    <strong className="capitalize">
                      {profile.roleRequest.requestedRole}
                    </strong>
                    . Please wait for admin review.
                  </span>
                </div>
              ) : (
                <>
                  <p className="text-gray-600">
                    Request additional roles to expand your permissions in the
                    Journal Management System.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={() => handleRoleRequest("reviewer")}
                      className="btn btn-outline border-green-600 text-green-700 hover:bg-green-50 w-full justify-start"
                    >
                      <FaUserPlus className="w-4 h-4" />
                      Request Reviewer Role
                    </button>
                    <button
                      onClick={() => handleRoleRequest("editor")}
                      className="btn btn-outline border-green-600 text-green-700 hover:bg-green-50 w-full justify-start"
                    >
                      <FaUserPlus className="w-4 h-4" />
                      Request Editor Role
                    </button>
                  </div>
                </>
              )}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={closeRoleRequestModal}
                  className="btn btn-outline"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
