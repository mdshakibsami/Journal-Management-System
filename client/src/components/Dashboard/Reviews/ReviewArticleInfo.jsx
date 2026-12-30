import {
  FaDownload,
  FaEdit,
  FaUser,
  FaTimes,
  FaCheckCircle,
  FaClock,
  FaCalendar,
} from "react-icons/fa";
import StatusBadge from "../../Shared/StatusBadge";
import { getFileUrl } from "../../../api/article.api";

export default function ReviewArticleInfo({ article, onOpenReviewModal }) {
  return (
    <>
      {/* Article Information */}
      <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-6">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold font-serif text-navy mb-4">
            {article.title}
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            <StatusBadge status={article.status} />
            {article.invitationResponse && (
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                  article.invitationResponse === "accepted"
                    ? "bg-navy-soft text-navy"
                    : article.invitationResponse === "rejected"
                      ? "bg-burgundy-soft text-burgundy"
                      : "bg-paper text-navy"
                }`}
              >
                {article.invitationResponse === "accepted" ? (
                  <FaCheckCircle />
                ) : (
                  <FaTimes />
                )}
                Invitation{" "}
                {article.invitationResponse.charAt(0).toUpperCase() +
                  article.invitationResponse.slice(1)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                article.myReviewStatus === "completed"
                  ? "bg-navy-soft text-navy"
                  : "bg-warning-soft text-warning"
              }`}
            >
              {article.myReviewStatus === "completed" ? (
                <FaCheckCircle />
              ) : (
                <FaClock />
              )}
              Review{" "}
              {article.myReviewStatus === "completed" ? "Completed" : "Pending"}
            </span>
            <span className="px-3 py-1 rounded-full bg-paper text-navy text-xs font-semibold">
              Version {article.version}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted mb-4 flex-wrap">
            <div className="flex items-center gap-2">
              <FaCalendar className="text-muted/70" />
              <span>
                Submitted: {new Date(article.createdAt).toLocaleDateString()}
              </span>
            </div>
            {article.assignedAt && (
              <div className="flex items-center gap-2">
                <FaClock className="text-muted/70" />
                <span>
                  Assigned: {new Date(article.assignedAt).toLocaleDateString()}
                </span>
              </div>
            )}
            {article.invitationDeadline && (
              <div className="flex items-center gap-2">
                <FaCalendar className="text-burgundy-line" />
                <span className="font-medium">
                  Invitation Deadline:{" "}
                  {new Date(article.invitationDeadline).toLocaleString()}
                </span>
              </div>
            )}
            {article.reviewDeadline &&
              article.invitationResponse === "accepted" && (
                <div className="flex items-center gap-2">
                  <FaCalendar className="text-burgundy-line" />
                  <span className="font-medium">
                    Review Deadline:{" "}
                    {new Date(article.reviewDeadline).toLocaleString()}
                  </span>
                </div>
              )}
          </div>
        </div>

        {/* Abstract */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-navy mb-3">Abstract</h3>
          <p className="text-ink leading-relaxed whitespace-pre-wrap">
            {article.abstract}
          </p>
        </div>

        {/* Keywords */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-navy mb-3">
              Keywords
            </h3>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-navy-soft text-navy rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Manuscript File */}
        {article.manuscriptFile && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-navy mb-3">
              Manuscript
            </h3>
            <a
              href={getFileUrl(article.manuscriptFile)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition"
            >
              <FaDownload />
              Download Manuscript
            </a>
          </div>
        )}

        {/* My Review (if exists) */}
        {article.myReview && (
          <div className="mb-6 bg-navy-soft border-l-4 border-burgundy rounded-lg p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-navy flex items-center gap-2">
                <FaCheckCircle className="text-navy" />
                Your Review
              </h3>
              <button
                onClick={() => onOpenReviewModal(true)}
                className="flex items-center gap-2 text-burgundy hover:text-burgundy font-medium text-sm"
              >
                <FaEdit />
                Edit
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-ink mb-1">
                  Recommendation:
                </p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                    article.myReview.recommendation === "accept"
                      ? "bg-navy-soft text-navy"
                      : article.myReview.recommendation === "reject"
                        ? "bg-burgundy-soft text-burgundy"
                        : "bg-burgundy-soft text-burgundy"
                  }`}
                >
                  {article.myReview.recommendation
                    ?.replace(/_/g, " ")
                    .toUpperCase() || "PENDING"}
                </span>
              </div>

              {article.myReview.commentsToAuthor && (
                <div>
                  <p className="text-sm font-semibold text-ink mb-1">
                    Comments to Author:
                  </p>
                  <p className="text-ink whitespace-pre-wrap">
                    {article.myReview.commentsToAuthor}
                  </p>
                </div>
              )}

              {article.myReview.commentsToEditor && (
                <div>
                  <p className="text-sm font-semibold text-ink mb-1">
                    Comments to Editor (Private):
                  </p>
                  <p className="text-ink whitespace-pre-wrap">
                    {article.myReview.commentsToEditor}
                  </p>
                </div>
              )}

              {article.myReview.reviewFile && (
                <div>
                  <p className="text-sm font-semibold text-ink mb-1">
                    Review File:
                  </p>
                  <p className="text-ink">{article.myReview.reviewFile}</p>
                </div>
              )}

              <div className="text-xs text-muted pt-2 border-t border-hairline">
                Submitted on{" "}
                {new Date(article.myReview.createdAt).toLocaleString()}
                {article.myReview.updatedAt !== article.myReview.createdAt && (
                  <span>
                    {" "}
                    • Last updated on{" "}
                    {new Date(article.myReview.updatedAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Authors */}
        {article.authors && article.authors.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-navy mb-3">
              Authors
            </h3>
            <div className="grid gap-3">
              {article.authors.map((author, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-paper rounded-lg"
                >
                  <FaUser className="text-muted/70 mt-1" />
                  <div>
                    <p className="font-semibold text-navy">{author.name}</p>
                    {author.affiliation && (
                      <p className="text-sm text-muted">
                        {author.affiliation}
                      </p>
                    )}
                    {author.email && (
                      <p className="text-sm text-muted">{author.email}</p>
                    )}
                    {author.ORCID && (
                      <p className="text-sm text-muted">
                        ORCID: {author.ORCID}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
