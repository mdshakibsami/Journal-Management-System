import { FaDownload, FaFileAlt } from "react-icons/fa";
import { getDownloadUrl } from "../../api/settings.api";

export default function CallForPapersSection({
  latestCfp,
  previewPdfUrl,
}) {
  return (
    <>
        {/* ==================== CALL FOR PAPER SECTION ==================== */}

        <div className="flex items-center gap-3 my-10 mb-8">
          <FaFileAlt className="text-4xl text-navy" />
          <h2 className="text-3xl font-semibold font-serif text-navy">
            Call for Papers
          </h2>
        </div>

        <section
          id="call-for-papers"
          className="border border-hairline bg-white rounded-lg my-10   shadow-none p-5 sm:p-6 mb-8"
        >
          <div className="flex flex-col lg:flex-row  gap-6">
            {/* Download Section */}
            <div className="flex flex-col justify-between w-full lg:w-64">
              <div>
                <h3 className="text-xl sm:text-2xl font-semibold text-navy mb-4">
                  Download Call for Papers
                </h3>
                <p className="text-sm sm:text-base text-ink mb-6">
                  Access the complete Call for Papers document with all
                  submission guidelines, important dates, and author
                  requirements.
                </p>
              </div>

              {latestCfp?.path ? (
                <a
                  href={getDownloadUrl(latestCfp.path)}
                  download
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition w-full text-sm sm:text-base"
                >
                  <FaDownload />
                  Download PDF
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-hairline text-white rounded-md font-medium w-full text-sm sm:text-base"
                >
                  <FaDownload />
                  Download PDF
                </button>
              )}
            </div>

            {/* PDF Preview */}
            <div className="flex-1 bg-paper rounded-lg border-2 border-burgundy overflow-hidden h-125 lg:h-150">
              {previewPdfUrl ? (
                <iframe
                  src={previewPdfUrl}
                  title="Call for Papers PDF"
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted">
                  {latestCfp?.path
                    ? "Loading Call for Papers PDF preview..."
                    : "No Call for Papers PDF available"}
                </div>
              )}
            </div>
          </div>
        </section>
    </>
  );
}
