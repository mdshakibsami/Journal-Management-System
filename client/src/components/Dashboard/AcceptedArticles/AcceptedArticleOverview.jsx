import {
  FaDownload,
  FaCheckCircle,
  FaFile,
  FaSpinner,
  FaUser,
  FaTag,
  FaUsers,
} from "react-icons/fa";
import { getDownloadUrl } from "../../../utils/fileUrl";

export default function AcceptedArticleOverview({
  article,
  uploading,
  onUploadProofCopy,
  onPublish,
}) {
  return (
    <>
        {/* Main Content */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Article Header */}
        <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6">
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy mb-4">
            {article.title}
          </h1>
          <p className="text-muted leading-relaxed mb-4">
            {article.abstract}
          </p>

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-navy-soft rounded-lg p-4">
              <p className="text-sm text-navy font-medium mb-1">Status</p>
              <p className="text-lg font-semibold text-navy">
                {article.status?.toUpperCase()}
              </p>
            </div>
            <div className="bg-violet-soft rounded-lg p-4">
              <p className="text-sm text-violet font-medium mb-1">
                Version
              </p>
              <p className="text-lg font-semibold text-violet">
                v{article.version || 1}
              </p>
            </div>
            <div className="bg-navy-soft rounded-lg p-4">
              <p className="text-sm text-navy font-medium mb-1">
                Submitted
              </p>
              <p className="text-lg font-semibold text-navy">
                {new Date(article.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="bg-burgundy-soft rounded-lg p-4">
              <p className="text-sm text-burgundy font-medium mb-1">
                Accepted
              </p>
              <p className="text-lg font-semibold text-burgundy">
                {article.updatedAt
                  ? new Date(article.updatedAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
            <div className="bg-success-soft rounded-lg p-4">
              <p className="text-sm text-success font-medium mb-1">
                Accepted By
              </p>
              <p className="text-lg font-semibold text-success">
                {article.acceptedBy?.name || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Authors */}
        <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
            <FaUsers className="w-5 h-5 text-navy" />
            Authors
          </h2>
          <div className="space-y-3">
            {article.authors && article.authors.length > 0 ? (
              article.authors.map((author, index) => (
                <div
                  key={index}
                  className="border border-hairline rounded-lg p-4 bg-paper"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-navy">
                        {author.name}
                        {author.isCorresponding && (
                          <span className="ml-2 inline-block px-2 py-1 bg-navy-soft text-navy text-xs rounded-full font-medium">
                            Corresponding
                          </span>
                        )}
                      </p>
                      {author.email && (
                        <p className="text-sm text-muted mt-1">
                          {author.email}
                        </p>
                      )}
                      {author.affiliation && (
                        <p className="text-sm text-muted">
                          {author.affiliation}
                        </p>
                      )}
                      {author.ORCID && (
                        <p className="text-sm text-muted">
                          ORCID: {author.ORCID}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted">No authors listed</p>
            )}
          </div>
        </div>

        {/* Keywords */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
              <FaTag className="w-5 h-5 text-navy" />
              Keywords
            </h2>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-navy-soft text-navy"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Reviewers */}
        {article.assignedReviewers && article.assignedReviewers.length > 0 && (
          <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
              <FaUser className="w-5 h-5 text-violet" />
              Assigned Reviewers
            </h2>
            <div className="space-y-3">
              {article.assignedReviewers.map((reviewer, index) => (
                <div
                  key={index}
                  className="border border-violet-line rounded-lg p-4 bg-violet-soft"
                >
                  <p className="font-semibold text-navy">
                    {reviewer.userId?.name || "Unknown"}
                  </p>
                  <p className="text-sm text-muted">
                    {reviewer.userId?.email || "N/A"}
                  </p>
                  <p className="text-xs text-muted mt-2">
                    Assigned on {new Date(reviewer.assignedAt).toLocaleDateString()}
                  </p>
                  <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                    reviewer.status === "completed"
                      ? "bg-navy-soft text-navy"
                      : "bg-warning-soft text-warning"
                  }`}>
                    {reviewer.status?.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Section */}
        <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-navy mb-4 flex items-center gap-2">
            <FaFile className="w-5 h-5 text-burgundy" />
            Files
          </h2>
          <div className="space-y-3">
            {/* Manuscript */}
            <div className="border border-hairline rounded-lg p-4 flex items-center justify-between bg-paper">
              <div className="flex items-center gap-3">
                <FaFile className="w-5 h-5 text-burgundy" />
                <div>
                  <p className="font-semibold text-navy">Manuscript</p>
                  <p className="text-sm text-muted">
                    {article.manuscriptFile}
                  </p>
                </div>
              </div>
              <a
                href={getDownloadUrl(article.manuscriptFile)}
                download
                title="Download Manuscript"
                className="p-2 text-navy hover:bg-navy-soft rounded-md transition"
              >
                <FaDownload className="w-5 h-5" />
              </a>
            </div>

            {/* Proof Copy */}
            <div className="border border-hairline rounded-lg p-4">
              {article.proofCopyFile ? (
                <div className="flex items-center justify-between bg-navy-soft">
                  <div className="flex items-center gap-3 flex-1">
                    <FaFile className="w-5 h-5 text-navy" />
                    <div>
                      <p className="font-semibold text-navy">Proof Copy</p>
                      <p className="text-sm text-muted">
                        {article.proofCopyFile}
                      </p>
                    </div>
                  </div>
                  <a
                    href={getDownloadUrl(article.proofCopyFile)}
                    download
                    title="Download Proof Copy"
                    className="p-2 text-navy hover:bg-navy-soft rounded-md transition"
                  >
                    <FaDownload className="w-5 h-5" />
                  </a>
                </div>
              ) : (
                <div className="text-center py-6 bg-warning-soft rounded-lg border border-warning-line">
                  <p className="text-muted mb-3">No proof copy uploaded</p>
                  <button
                    onClick={onUploadProofCopy}
                    disabled={uploading}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-warning text-white rounded-md hover:bg-warning/85 transition disabled:bg-hairline"
                  >
                    {uploading ? (
                      <>
                        <FaSpinner className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <FaDownload className="w-4 h-4" />
                        Upload Proof Copy
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg border border-hairline shadow-none p-5 sm:p-6 flex gap-3">
          {article.proofCopyFile ? (
            <button
              onClick={onPublish}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-navy text-white rounded-md hover:bg-navy-hover transition font-medium"
            >
              <FaCheckCircle className="w-5 h-5" />
              Publish Article
            </button>
          ) : (
            <button
              onClick={onUploadProofCopy}
              disabled={uploading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-burgundy text-white rounded-md hover:bg-burgundy-hover transition font-medium disabled:bg-hairline"
            >
              {uploading ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FaDownload className="w-5 h-5" />
                  Upload Proof Copy First
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
