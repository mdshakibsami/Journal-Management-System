import {
  FaRobot,
  FaEnvelope,
  FaPhone,
  FaFacebook,
  FaLinkedin,
  FaSave,
  FaSpinner,
  FaFileAlt,
} from "react-icons/fa";

export default function SettingsForm({
  formData,
  onInputChange,
  onSubmit,
  saving,
}) {
  return (
        <form onSubmit={onSubmit} className="space-y-6">
          {/* AI & Plagiarism Scores */}
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaRobot className="text-xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Article Screening Thresholds
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  AI Score Threshold (%)
                </label>
                <input
                  type="number"
                  name="aiScore"
                  value={formData.aiScore}
                  onChange={onInputChange}
                  min="0"
                  max="100"
                  step="1"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
                <p className="text-xs text-muted mt-1">
                  Articles above this threshold will be flagged for AI content
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Plagiarism Score Threshold (%)
                </label>
                <input
                  type="number"
                  name="plagiarismScore"
                  value={formData.plagiarismScore}
                  onChange={onInputChange}
                  min="0"
                  max="100"
                  step="1"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
                <p className="text-xs text-muted mt-1">
                  Articles above this threshold will be flagged for plagiarism
                </p>
              </div>
            </div>
          </div>

          {/* Formatting Guidelines */}
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFileAlt className="text-xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Formatting Guidelines
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Font
                </label>
                <input
                  type="text"
                  name="formatting.font"
                  value={formData.formatting.font}
                  onChange={onInputChange}
                  placeholder="e.g., Times New Roman"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Font Size (pt)
                </label>
                <input
                  type="number"
                  name="formatting.fontSize"
                  value={formData.formatting.fontSize}
                  onChange={onInputChange}
                  min="6"
                  max="72"
                  step="1"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Line Spacing
                </label>
                <input
                  type="number"
                  name="formatting.lineSpacing"
                  value={formData.formatting.lineSpacing}
                  onChange={onInputChange}
                  min="1"
                  max="3"
                  step="0.1"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Citation Style
                </label>
                <input
                  type="text"
                  name="formatting.citationStyle"
                  value={formData.formatting.citationStyle}
                  onChange={onInputChange}
                  placeholder="e.g., APA, MLA, Chicago"
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Hero Section Content */}
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFileAlt className="text-xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Home Hero Content
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Hero Title
                </label>
                <input
                  type="text"
                  name="heroSection.title"
                  value={formData.heroSection.title}
                  onChange={onInputChange}
                  placeholder="Enter hero title"
                  maxLength={80}
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
                <p className="text-xs text-muted mt-1">
                  Up to 80 characters
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Hero Description
                </label>
                <textarea
                  name="heroSection.description"
                  value={formData.heroSection.description}
                  onChange={onInputChange}
                  placeholder="Enter hero description"
                  rows={4}
                  maxLength={180}
                  className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
                <p className="text-xs text-muted mt-1">
                  Up to 180 characters
                </p>
              </div>
            </div>
          </div>

          {/* Contrract Information */}
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaEnvelope className="text-xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Contract Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70" />
                  <input
                    type="email"
                    name="contractInfo.email"
                    value={formData.contractInfo.email}
                    onChange={onInputChange}
                    placeholder="contract@journal.com"
                    className="w-full pl-10 pr-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70" />
                  <input
                    type="tel"
                    name="contractInfo.phone"
                    value={formData.contractInfo.phone}
                    onChange={onInputChange}
                    placeholder="+1 234 567 8900"
                    className="w-full pl-10 pr-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-lg shadow-none border border-hairline p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaFacebook className="text-xl text-navy" />
              <h2 className="text-xl font-semibold font-serif text-navy">
                Social Media Links
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  Facebook URL
                </label>
                <div className="relative">
                  <FaFacebook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70" />
                  <input
                    type="url"
                    name="socialLinks.facebook"
                    value={formData.socialLinks.facebook}
                    onChange={onInputChange}
                    placeholder="https://facebook.com/yourpage"
                    className="w-full pl-10 pr-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-ink mb-2">
                  LinkedIn URL
                </label>
                <div className="relative">
                  <FaLinkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70" />
                  <input
                    type="url"
                    name="socialLinks.linkedin"
                    value={formData.socialLinks.linkedin}
                    onChange={onInputChange}
                    placeholder="https://linkedin.com/company/yourcompany"
                    className="w-full pl-10 pr-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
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
              className="flex items-center gap-2 px-6 py-3 bg-navy hover:bg-navy-hover disabled:bg-hairline text-white rounded-md font-medium transition"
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
  );
}
