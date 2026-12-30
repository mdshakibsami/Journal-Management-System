import { unwrapApiData, getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCog, FaSpinner } from "react-icons/fa";
import {
  getSettings,
  updateSettings,
  uploadCallForPaperPdf,
  getLatestCallForPaperPdf,
} from "../../api/settings.api";
import AlertModal from "../../components/Shared/AlertModal";
import SettingsForm from "../../components/Dashboard/Settings/SettingsForm";
import SettingsCfpSection from "../../components/Dashboard/Settings/SettingsCfpSection";
import { useAlert } from "../../hooks/useModals";
import { useAuth } from "../../hooks/useAuth";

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

  const fetchSettings = useCallback(async () => {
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
        const latestData = unwrapApiData(latestResponse);
        setLatestCfp(latestData || null);
      } catch {
        setLatestCfp(null);
      }
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: getApiErrorMessage(error, "Failed to fetch settings"),
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    if (!isAdmin) {
      navigate("/dashboard");
      return;
    }
    fetchSettings();
  }, [fetchSettings, isAdmin, navigate]);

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
        message: getApiErrorMessage(error, "Failed to update settings"),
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
        const latestData = unwrapApiData(latestResponse);
        setLatestCfp(latestData || null);
      } catch {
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
        message: getApiErrorMessage(error, "Failed to upload PDF"),
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <FaSpinner className="text-4xl text-navy animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FaCog className="text-2xl text-navy" />
            <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
              Settings
            </h1>
          </div>
          <p className="text-muted font-sans">
            Configure system settings and preferences
          </p>
        </div>

        <SettingsForm
          formData={formData}
          onInputChange={handleInputChange}
          onSubmit={handleSaveSettings}
          saving={saving}
        />

        <SettingsCfpSection
          uploading={uploading}
          onPdfUpload={handlePdfUpload}
          hasPdf={hasPdf}
          latestCfp={latestCfp}
        />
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
