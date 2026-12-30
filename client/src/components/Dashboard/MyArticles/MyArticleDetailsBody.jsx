import {
  FaArrowRight,
  FaCalendar,
  FaUser,
  FaFileAlt,
  FaDownload,
  FaCommentAlt,
  FaEdit,
} from "react-icons/fa";
import { getFileUrl } from "../../../api/article.api";

export default function MyArticleDetailsBody({
  article,
  onSelectComment,
  manuscriptUrl,
}) {
  return (
    <>
        {/* Article Header */}
        <div className="p-5 sm:p-6 border-b border-hairline">
          <h2 className="text-2xl font-semibold text-navy mb-4">
            {article.title}
          </h2>
          <div className="flex flex-wrap gap-4 text-sm text-muted">
            <div className="flex items-center gap-2">
              <FaCalendar className="w-4 h-4" />
              <span>
                Created:{" "}
                {new Date(article.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <FaFileAlt className="w-4 h-4" />
              <span>Version {article.version}</span>
            </div>
          </div>
        </div>

        {/* Abstract Section */}
        <div className="p-5 sm:p-6 border-b border-hairline">
          <h3 className="text-lg font-semibold text-navy mb-3">Abstract</h3>
          <p className="text-ink leading-relaxed">{article.abstract}</p>
        </div>

        {/* Keywords Section */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="p-5 sm:p-6 border-b border-hairline">
            <h3 className="text-lg font-semibold text-navy mb-3">
              Keywords
            </h3>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-paper text-ink rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Authors Section */}
        {article.authors && article.authors.length > 0 && (
          <div className="p-5 sm:p-6 border-b border-hairline">
            <h3 className="text-lg font-semibold text-navy mb-4">
              Authors
            </h3>
            <div className="space-y-3">
              {article.authors.map((author, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-paper rounded-lg"
                >
                  <FaUser className="w-4 h-4 text-muted/70 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-navy">{author.name}</p>
                      {author.isCorresponding && (
                        <span className="px-2 py-0.5 bg-navy-soft text-navy text-xs rounded-full">
                          Corresponding
                        </span>
                      )}
                    </div>
                    {author.affiliation && (
                      <p className="text-sm text-muted">
                        {author.affiliation}
                      </p>
                    )}
                    <div className="flex gap-3 mt-1 text-xs text-muted">
                      {author.email && <span>{author.email}</span>}
                      {author.ORCID && <span>ORCID: {author.ORCID}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Manuscript Download */}
        {manuscriptUrl && (
          <div className="p-5 sm:p-6">
            <h3 className="text-lg font-semibold text-navy mb-3">
              Manuscript
            </h3>
            <a
              href={manuscriptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-navy text-white rounded-md hover:bg-navy-hover transition"
            >
              <FaDownload />
              <span>Download Manuscript PDF</span>
            </a>
          </div>
        )}

        {/* Reviewer Feedback Section */}
        {article.reviews && article.reviews.length > 0 && (
          <div className="p-5 sm:p-6 border-t border-hairline">
            <h3 className="text-lg font-semibold text-navy mb-4">
              Reviewer Feedback
            </h3>
            <p className="text-sm text-muted mb-4">
              Comments from reviewers on your manuscript
            </p>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-warning-line"></div>

              <div className="space-y-6">
                {article.reviews.map((review, index) => (
                  <div key={index} className="relative pl-10">
                    {/* Timeline dot */}
                    <div className="absolute left-2 top-2 w-4 h-4 bg-warning rounded-full border-2 border-white shadow"></div>

                    <div className="p-4 bg-warning-soft border border-warning-line rounded-lg">
                      <div className="flex items-start gap-3">
                        <FaCommentAlt className="w-4 h-4 text-warning mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-navy">
                                {review.reviewerLabel}
                              </p>
                              {review.createdAt && (
                                <span className="text-xs text-muted">
                                  {new Date(
                                    review.createdAt,
                                  ).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })}
                                </span>
                              )}
                            </div>
                            {review.recommendation && (
                              <span
                                className={`px-2 py-1 text-xs rounded-full font-medium ${
                                  review.recommendation === "accept"
                                    ? "bg-navy-soft text-navy"
                                    : review.recommendation === "minor_revision"
                                      ? "bg-warning-soft text-warning"
                                      : review.recommendation ===
                                          "major_revision"
                                        ? "bg-burgundy-soft text-burgundy"
                                        : "bg-burgundy-soft text-burgundy"
                                }`}
                              >
                                {review.recommendation === "accept"
                                  ? "Accept"
                                  : review.recommendation === "minor_revision"
                                    ? "Minor Revision"
                                    : review.recommendation === "major_revision"
                                      ? "Major Revision"
                                      : "Reject"}
                              </span>
                            )}
                          </div>
                          <p className="text-ink whitespace-pre-wrap">
                            {review.commentsToAuthor}
                          </p>
                          {review.reviewFile && (
                            <a
                              href={getFileUrl(review.reviewFile)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 mt-3 text-sm text-warning hover:text-warning"
                            >
                              <FaDownload className="w-3 h-3" />
                              <span>Download Review Document</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Editor's Revision Comments Section */}
        {article.editorCommentsToAuthor &&
          article.editorCommentsToAuthor.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-hairline">
              <h3 className="text-lg font-semibold text-navy mb-4">
                Editor's Revision Notes
              </h3>
              <p className="text-sm text-muted mb-4">
                Comments from the editor regarding required revisions
              </p>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-navy-soft"></div>

                <div className="space-y-4">
                  {article.editorCommentsToAuthor.map(
                    (editorComment, index) => {
                      // Split comment into lines and show first 2-3 lines
                      const lines = editorComment.comment.split("\n");
                      const truncatedComment = lines
                        .slice(0, 3)
                        .join("\n");
                      const hasMoreContent =
                        lines.length > 3 ||
                        editorComment.comment.length > 200;

                      return (
                        <div key={index} className="relative pl-10">
                          {/* Timeline dot */}
                          <div className="absolute left-2 top-2 w-4 h-4 bg-navy rounded-full border-2 border-white shadow"></div>

                          <div className="p-4 bg-navy-soft border border-hairline rounded-lg">
                            <div className="flex items-start gap-3">
                              <FaEdit className="w-4 h-4 text-navy mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-navy">
                                      Revision Request {index + 1}
                                    </p>
                                    {editorComment.date && (
                                      <span className="text-xs text-muted">
                                        {new Date(
                                          editorComment.date,
                                        ).toLocaleDateString("en-US", {
                                          year: "numeric",
                                          month: "short",
                                          day: "numeric",
                                        })}
                                      </span>
                                    )}
                                  </div>
                                  {editorComment.revisionType && (
                                    <span
                                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                                        editorComment.revisionType ===
                                        "minor_revision"
                                          ? "bg-warning-soft text-warning"
                                          : "bg-burgundy-soft text-burgundy"
                                      }`}
                                    >
                                      {editorComment.revisionType ===
                                      "minor_revision"
                                        ? "Minor Revision"
                                        : "Major Revision"}
                                    </span>
                                  )}
                                </div>
                                <p className="text-ink whitespace-pre-wrap line-clamp-3">
                                  {truncatedComment}
                                </p>
                                {hasMoreContent && (
                                  <button
                                    onClick={() =>
                                      onSelectComment(editorComment)
                                    }
                                    className="mt-3 inline-flex items-center gap-1.5 text-navy hover:text-burgundy font-medium text-sm transition"
                                  >
                                    See More <FaArrowRight className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          )}
    </>
  );
}
