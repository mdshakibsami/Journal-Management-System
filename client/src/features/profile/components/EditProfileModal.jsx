import { useState } from "react";
import { FaPlus, FaTimes } from "react-icons/fa";
import { SiGooglescholar, SiLinkedin, SiResearchgate } from "react-icons/si";
import { BsGlobe } from "react-icons/bs";
import Loader from "../../../components/Shared/Loader";

const socialFields = [
  {
    name: "linkedin",
    label: "LinkedIn",
    icon: <SiLinkedin className="text-navy" />,
    placeholder: "https://linkedin.com/in/username",
  },
  {
    name: "googleScholar",
    label: "Google Scholar",
    icon: <SiGooglescholar className="text-navy" />,
    placeholder: "https://scholar.google.com/citations?user=...",
  },
  {
    name: "researchGate",
    label: "ResearchGate",
    icon: <SiResearchgate className="text-success" />,
    placeholder: "https://researchgate.net/profile/...",
  },
  {
    name: "personalWebsite",
    label: "Personal Website",
    icon: <BsGlobe className="text-muted" />,
    placeholder: "https://yourwebsite.com",
  },
];

export default function EditProfileModal({
  profile,
  onClose,
  onUpdate,
  updateLoading,
  updateError,
  showAlert,
}) {
  const [formData, setFormData] = useState({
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
  const [newExpertise, setNewExpertise] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSocialLinkChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [name]: value },
    }));
  };

  const addExpertise = () => {
    const value = newExpertise.trim();
    if (value && !formData.expertise.includes(value)) {
      setFormData((prev) => ({
        ...prev,
        expertise: [...prev.expertise, value],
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
      showAlert({
        type: "success",
        title: "Profile Updated",
        message: "Your profile has been updated successfully",
      });
      onClose();
    } else {
      showAlert({
        type: "error",
        title: "Update Failed",
        message: result.message || "Failed to update profile",
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="border border-hairline bg-white rounded-lg shadow-none w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-hairline px-6 py-4 flex items-center justify-between">
          <h3 className="text-2xl font-semibold text-navy">
            Edit Profile
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-navy-soft rounded-lg transition"
          >
            <FaTimes className="w-5 h-5 text-muted" />
          </button>
        </div>

        <form onSubmit={handleUpdate} className="p-6 space-y-6">
          {updateError && (
            <div className="alert alert-error">
              <span>{updateError}</span>
            </div>
          )}

          <div className="space-y-4">
            <h4 className="font-semibold text-navy text-lg border-b pb-2">
              Basic Information
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-ink">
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
                <label className="text-sm font-medium text-ink">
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
                <label className="text-sm font-medium text-ink">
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
                <label className="text-sm font-medium text-ink">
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
              <label className="text-sm font-medium text-ink">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                className="textarea textarea-bordered w-full"
                rows="3"
                maxLength="1000"
                placeholder="Tell us about yourself..."
              />
              <p className="text-xs text-muted">
                {formData.bio.length}/1000 characters
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-navy text-lg border-b pb-2">
              Areas of Expertise
            </h4>

            <div className="flex gap-2">
              <input
                type="text"
                value={newExpertise}
                onChange={(e) => setNewExpertise(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addExpertise();
                  }
                }}
                className="input input-bordered flex-1"
                placeholder="Add expertise area (e.g., Machine Learning)"
              />
              <button
                type="button"
                onClick={addExpertise}
                className="btn bg-navy hover:bg-navy-hover text-white border-none"
              >
                <FaPlus />
              </button>
            </div>

            {formData.expertise.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.expertise.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="badge badge-lg bg-navy-soft text-navy border-hairline gap-2"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeExpertise(index)}
                      className="hover:text-burgundy"
                    >
                      <FaTimes className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-navy text-lg border-b pb-2">
              Social & Research Links
            </h4>

            <div className="space-y-3">
              {socialFields.map(({ name, label, icon, placeholder }) => (
                <div key={name} className="space-y-2">
                  <label className="text-sm font-medium text-ink flex items-center gap-2">
                    {icon}
                    {label}
                  </label>
                  <input
                    type="url"
                    name={name}
                    value={formData.socialLinks[name]}
                    onChange={handleSocialLinkChange}
                    className="input input-bordered w-full"
                    placeholder={placeholder}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-outline"
              disabled={updateLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn bg-navy hover:bg-navy-hover text-white border-none"
              disabled={updateLoading}
            >
              {updateLoading ? <Loader /> : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
