import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaCog,
  FaRobot,
  FaFileAlt,
  FaEnvelope,
  FaPhone,
  FaFacebook,
  FaLinkedin,
  FaUpload,
  FaSave,
  FaSpinner,
  FaFilePdf,
} from "react-icons/fa";
import {
  getSettings,
  updateSettings,
  uploadCallForPaperPdf,
  getCallForPaperPdfUrl,
  getLatestCallForPaperPdf,
} from "../../api/settings.api";
import AlertModal from "../../components/Shared/AlertModal";
import { useAlert } from "../../hooks/useModals";
import { useAuth } from "../../context/AuthContext";

export default function Settings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();
  const [latestCfp, setLatestCfp] = useState(null);

  const [formData, setFormData] = useState({
    aiScore: 70,
    plagiarismScore: 15,
    formatting: {
      font: "",
      fontSize: 12,
      lineSpacing: 1.5,
      citationStyle: "",
    },
    contractInfo: {
      email: "",
      phone: "",
    },
    heroSection: {
      title: "",
      description: "",
    },
    socialLinks: {
      facebook: "",
      linkedin: "",
    },
  });

  const [hasPdf, setHasPdf] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate("/dashboard");
      return;
    }
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      const settings = response.data.data;

      setFormData({
        aiScore: settings.aiScore || 70,
        plagiarismScore: settings.plagiarismScore || 15,
        formatting: {
          font: settings.formatting?.font || "",
          fontSize: settings.formatting?.fontSize ?? 12,
          lineSpacing: settings.formatting?.lineSpacing ?? 1.5,
          citationStyle: settings.formatting?.citationStyle || "",
        },
        contractInfo: {
          email: settings.contractInfo?.email || "",
          phone: settings.contractInfo?.phone || "",
        },
        heroSection: {
          title: settings.heroSection?.title || "",
          description: settings.heroSection?.description || "",
        },
        socialLinks: {
          facebook: settings.socialLinks?.facebook || "",
          linkedin: settings.socialLinks?.linkedin || "",
        },
      });

      setHasPdf(!!settings.callForPaperPdf);
      try {
        const latestResponse = await getLatestCallForPaperPdf();
        const latestData = latestResponse.data.data || latestResponse.data;
        setLatestCfp(latestData || null);
      } catch (err) {
        setLatestCfp(null);
      }
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch settings",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const clampScore = (val) => {
      const num = Number(val);
      if (Number.isNaN(num)) return 0;
      return Math.min(100, Math.max(0, num));
    };

    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      const nextValue =
        parent === "formatting" &&
        (child === "fontSize" || child === "lineSpacing")
          ? value === ""
            ? ""
            : Number(value)
          : value;

      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: nextValue,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name.includes("Score") ? clampScore(value) : value,
      }));
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();

    const isValidEmail = (value) =>
      typeof value === "string" &&
      value.length <= 254 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isValidPhone = (value) =>
      typeof value === "string" && /^[+()\-\s\d]{6,20}$/.test(value);
    const isValidUrl = (value) =>
      typeof value === "string" && /^https?:\/\//i.test(value);

    if (formData.aiScore < 0 || formData.aiScore > 100) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "AI score must be between 0 and 100",
      });
      return;
    }

    if (formData.plagiarismScore < 0 || formData.plagiarismScore > 100) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Plagiarism score must be between 0 and 100",
      });
      return;
    }

    if (formData.formatting.font && formData.formatting.font.length > 100) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Font must be a valid string",
      });
      return;
    }

    if (formData.formatting.fontSize < 6 || formData.formatting.fontSize > 72) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Font size must be between 6 and 72",
      });
      return;
    }

    if (
      formData.formatting.lineSpacing < 1 ||
      formData.formatting.lineSpacing > 3
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Line spacing must be between 1 and 3",
      });
      return;
    }

    if (
      formData.formatting.citationStyle &&
      formData.formatting.citationStyle.length > 100
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Citation style must be a valid string",
      });
      return;
    }

    if (
      formData.contractInfo.email &&
      !isValidEmail(formData.contractInfo.email)
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Please enter a valid email address",
      });
      return;
    }

    if (
      formData.contractInfo.phone &&
      !isValidPhone(formData.contractInfo.phone)
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Please enter a valid phone number",
      });
      return;
    }

    if (formData.heroSection.title && formData.heroSection.title.length > 80) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Hero title must be 80 characters or less",
      });
      return;
    }

    if (
      formData.heroSection.description &&
      formData.heroSection.description.length > 180
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Hero description must be 180 characters or less",
      });
      return;
    }

    if (
      formData.socialLinks.facebook &&
      !isValidUrl(formData.socialLinks.facebook)
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Facebook link must be a valid URL",
      });
      return;
    }

    if (
      formData.socialLinks.linkedin &&
      !isValidUrl(formData.socialLinks.linkedin)
    ) {
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "LinkedIn link must be a valid URL",
      });
      return;
    }

    try {
      setSaving(true);
      await updateSettings(formData);

      showAlert({
        type: "success",
        title: "Success",
        message: "Settings updated successfully!",
      });
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to update settings",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      showAlert({
        type: "error",
        title: "Invalid File",
        message: "Please upload a PDF file only",
      });
      return;
    }

    try {
      setUploading(true);
      await uploadCallForPaperPdf(file);
      setHasPdf(true);
      try {
        const latestResponse = await getLatestCallForPaperPdf();
        const latestData = latestResponse.data.data || latestResponse.data;
        setLatestCfp(latestData || null);
      } catch (err) {
        setLatestCfp(null);
      }

      showAlert({
        type: "success",
        title: "Success",
        message: "Call for Paper PDF uploaded successfully!",
      });
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to upload PDF",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FaSpinner className="text-4xl text-green-600 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FaCog className="text-2xl text-green-600" />
            <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">
              Settings
            </h1>
          </div>
          <p className="text-gray-600 libre-baskerville">
            Configure system settings and preferences
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* AI & Plagiarism Scores */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaRobot className="text-xl text-green-600" />
              <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                Article Screening Thresholds
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  AI Score Threshold (%)
                </label>
                <input
                  type="number"
                  name="aiScore"
                  value={formData.aiScore}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                  step="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Articles above this threshold will be flagged for AI content
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Plagiarism Score Threshold (%)
                </label>
                <input
                  type="number"
                  name="plagiarismScore"
                  value={formData.plagiarismScore}
                  onChange={handleInputChange}
                  min="0"
                  max="100"
                  step="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Articles above this threshold will be flagged for plagiarism
                </p>
              </div>
            </div>
          </div>

          {/* Formatting Guidelines */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFileAlt className="text-xl text-green-600" />
              <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                Formatting Guidelines
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Font
                </label>
                <input
                  type="text"
                  name="formatting.font"
                  value={formData.formatting.font}
                  onChange={handleInputChange}
                  placeholder="e.g., Times New Roman"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Font Size (pt)
                </label>
                <input
                  type="number"
                  name="formatting.fontSize"
                  value={formData.formatting.fontSize}
                  onChange={handleInputChange}
                  min="6"
                  max="72"
                  step="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Line Spacing
                </label>
                <input
                  type="number"
                  name="formatting.lineSpacing"
                  value={formData.formatting.lineSpacing}
                  onChange={handleInputChange}
                  min="1"
                  max="3"
                  step="0.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Citation Style
                </label>
                <input
                  type="text"
                  name="formatting.citationStyle"
                  value={formData.formatting.citationStyle}
                  onChange={handleInputChange}
                  placeholder="e.g., APA, MLA, Chicago"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Hero Section Content */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFileAlt className="text-xl text-green-600" />
              <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                Home Hero Content
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hero Title
                </label>
                <input
                  type="text"
                  name="heroSection.title"
                  value={formData.heroSection.title}
                  onChange={handleInputChange}
                  placeholder="Enter hero title"
                  maxLength={80}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Up to 80 characters
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hero Description
                </label>
                <textarea
                  name="heroSection.description"
                  value={formData.heroSection.description}
                  onChange={handleInputChange}
                  placeholder="Enter hero description"
                  rows={4}
                  maxLength={180}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Up to 180 characters
                </p>
              </div>
            </div>
          </div>

          {/* Contrract Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaEnvelope className="text-xl text-green-600" />
              <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                Contract Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    name="contractInfo.email"
                    value={formData.contractInfo.email}
                    onChange={handleInputChange}
                    placeholder="contract@journal.com"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    name="contractInfo.phone"
                    value={formData.contractInfo.phone}
                    onChange={handleInputChange}
                    placeholder="+1 234 567 8900"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFacebook className="text-xl text-green-600" />
              <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                Social Media Links
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Facebook URL
                </label>
                <div className="relative">
                  <FaFacebook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    name="socialLinks.facebook"
                    value={formData.socialLinks.facebook}
                    onChange={handleInputChange}
                    placeholder="https://facebook.com/yourpage"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  LinkedIn URL
                </label>
                <div className="relative">
                  <FaLinkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    name="socialLinks.linkedin"
                    value={formData.socialLinks.linkedin}
                    onChange={handleInputChange}
                    placeholder="https://linkedin.com/company/yourcompany"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg font-medium transition"
            >
              {saving ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </form>

        {/* Call for Paper PDF Upload */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FaFileAlt className="text-xl text-green-600" />
            <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
              Call for Paper
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-600 libre-baskerville">
              Upload the Call for Paper PDF document. New uploads will replace
              the existing file.
            </p>

            <div className="flex items-center gap-4">
              <label
                htmlFor="pdf-upload"
                className={`flex items-center gap-2 px-6 py-3 ${
                  uploading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
                } text-white rounded-lg font-medium transition`}
              >
                {uploading ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FaUpload />
                    Upload PDF
                  </>
                )}
              </label>
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                disabled={uploading}
                className="hidden"
              />

              {hasPdf && (
                <a
                  href={getCallForPaperPdfUrl(latestCfp?.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                    latestCfp?.path
                      ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <FaFilePdf className="text-red-600" />
                  View Current PDF
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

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
