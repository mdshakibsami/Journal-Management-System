import { FaFileAlt, FaFilePdf, FaSpinner, FaUpload } from "react-icons/fa";
import { getCallForPaperPdfUrl } from "../../../api/settings.api";

export default function SettingsCfpSection({
  uploading,
  onPdfUpload,
  hasPdf,
  latestCfp,
}) {
  return (
    <>
        {/* Call for Paper PDF Upload */}
        <div className="mt-6 bg-white rounded-lg shadow-none border border-hairline p-6">
          <div className="flex items-center gap-2 mb-4">
            <FaFileAlt className="text-xl text-navy" />
            <h2 className="text-xl font-semibold ibm-plex-sans text-navy">
              Call for Paper
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-muted libre-baskerville">
              Upload the Call for Paper PDF document. New uploads will replace
              the existing file.
            </p>

            <div className="flex items-center gap-4">
              <label
                htmlFor="pdf-upload"
                className={`flex items-center gap-2 px-6 py-3 ${
                  uploading
                    ? "bg-muted/50 cursor-not-allowed"
                    : "bg-navy hover:bg-navy-hover cursor-pointer"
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
                onChange={onPdfUpload}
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
                      ? "bg-paper hover:bg-hairline text-ink"
                      : "bg-hairline text-muted/70 cursor-not-allowed"
                  }`}
                >
                  <FaFilePdf className="text-burgundy" />
                  View Current PDF
                </a>
              )}
            </div>
          </div>
        </div>
    </>
  );
}
