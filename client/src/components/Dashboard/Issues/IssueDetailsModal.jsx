import { Link } from "react-router-dom";
import { FaEye } from "react-icons/fa";
import BaseModal from "../../../components/Shared/BaseModal";

export default function IssueDetailsModal({
  isOpen,
  onClose,
  issue,
  getAuthorNames,
}) {
  return (
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title={`Issue Articles${issue ? ` • Vol. ${issue.volume}, No. ${issue.number}` : ""}`}
        size="lg"
      >
        {!issue ? (
          <p className="text-muted">No issue selected.</p>
        ) : issue.articles?.length ? (
          <div className="space-y-4">
            {issue.articles.map((article) => (
              <div
                key={article?._id || article}
                className="border border-hairline rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold ibm-plex-sans text-navy line-clamp-2">
                    {article?.title || "Untitled Article"}
                  </h3>
                  <p className="text-sm libre-baskerville text-muted mt-1 line-clamp-1">
                    {getAuthorNames(article?.authors)}
                  </p>
                  {article?.publishedDate && (
                    <p className="text-xs text-muted mt-1">
                      Published:{" "}
                      {new Date(article.publishedDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                {article?._id && (
                  <Link
                    to={`/archives/${issue.volume}/${issue.number}/${article._id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-navy hover:bg-navy-hover text-white rounded-lg text-sm font-medium transition"
                  >
                    <FaEye />
                    View
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">
            No published articles found in this issue.
          </p>
        )}
      </BaseModal>
  );
}
