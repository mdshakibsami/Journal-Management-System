import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { myArticleDetails } from "../../api/article.api";
import {
  FaArrowLeft,
  FaCalendar,
  FaUser,
  FaFileAlt,
  FaDownload,
  FaCommentAlt,
  FaEdit,
  FaTimes,
} from "react-icons/fa";
import { ENV } from "../../utils/env";
import StatusBadge from "../../components/Shared/StatusBadge";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert } from "../../hooks/useModals";

export default function MyArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedComment, setSelectedComment] = useState(null);
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    // If no id provided, redirect to articles list
    if (!id) {
      navigate("/dashboard/articles");
      return;
    }

    const fetchArticleDetails = async () => {
      setLoading(true);
      try {
        const response = await myArticleDetails(id);
        console.log("response ", response);
        setArticle(response.data.data || response.data);
      } catch (error) {
        showAlert({
          type: "error",
          title: "Error",
          message:
            error.response?.data?.message || "Failed to fetch article details",
        });
        navigate("/dashboard/articles");
      } finally {
        setLoading(false);
      }
    };

    fetchArticleDetails();
  }, [id, navigate]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!article) {
    return null;
  }

  const manuscriptUrl = article.manuscriptFile
    ? `${ENV.BACKEND_URL}/${article.manuscriptFile}`
    : null;

  return (
    <>
      <div className="p-8 max-w-5xl mx-auto">
      {/* Header with Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/articles")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition mb-4"
        >
          <FaArrowLeft />
          <span>Back to Articles</span>
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">Article Details</h1>
          <StatusBadge status={article.status} />
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Article Header */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {article.title}
          </h2>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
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
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Abstract</h3>
          <p className="text-gray-700 leading-relaxed">{article.abstract}</p>
        </div>

        {/* Keywords Section */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Keywords
            </h3>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Authors Section */}
        {article.authors && article.authors.length > 0 && (
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Authors
            </h3>
            <div className="space-y-3">
              {article.authors.map((author, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <FaUser className="w-4 h-4 text-gray-400 mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{author.name}</p>
                      {author.isCorresponding && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          Corresponding
                        </span>
                      )}
                    </div>
                    {author.affiliation && (
                      <p className="text-sm text-gray-600">
                        {author.affiliation}
                      </p>
                    )}
                    <div className="flex gap-3 mt-1 text-xs text-gray-500">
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
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Manuscript
            </h3>
            <a
              href={manuscriptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <FaDownload />
              <span>Download Manuscript PDF</span>
            </a>
          </div>
        )}

        {/* Reviewer Feedback Section */}
        {article.reviews && article.reviews.length > 0 && (
          <div className="p-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Reviewer Feedback
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Comments from reviewers on your manuscript
            </p>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-amber-200"></div>

              <div className="space-y-6">
                {article.reviews.map((review, index) => (
                  <div key={index} className="relative pl-10">
                    {/* Timeline dot */}
                    <div className="absolute left-2 top-2 w-4 h-4 bg-amber-500 rounded-full border-2 border-white shadow"></div>

                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <FaCommentAlt className="w-4 h-4 text-amber-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">
                                {review.reviewerLabel}
                              </p>
                              {review.createdAt && (
                                <span className="text-xs text-gray-500">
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
                                    ? "bg-green-100 text-green-800"
                                    : review.recommendation === "minor_revision"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : review.recommendation ===
                                          "major_revision"
                                        ? "bg-orange-100 text-orange-800"
                                        : "bg-red-100 text-red-800"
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
                          <p className="text-gray-700 whitespace-pre-wrap">
                            {review.commentsToAuthor}
                          </p>
                          {review.reviewFile && (
                            <a
                              href={`${ENV.BACKEND_URL}/${review.reviewFile}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 mt-3 text-sm text-amber-700 hover:text-amber-900"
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
            <div className="p-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Editor's Revision Notes
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Comments from the editor regarding required revisions
              </p>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-200"></div>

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
                          <div className="absolute left-2 top-2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow"></div>

                          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <FaEdit className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-gray-900">
                                      Revision Request {index + 1}
                                    </p>
                                    {editorComment.date && (
                                      <span className="text-xs text-gray-500">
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
                                          ? "bg-yellow-100 text-yellow-800"
                                          : "bg-orange-100 text-orange-800"
                                      }`}
                                    >
                                      {editorComment.revisionType ===
                                      "minor_revision"
                                        ? "Minor Revision"
                                        : "Major Revision"}
                                    </span>
                                  )}
                                </div>
                                <p className="text-gray-700 whitespace-pre-wrap line-clamp-3">
                                  {truncatedComment}
                                </p>
                                {hasMoreContent && (
                                  <button
                                    onClick={() =>
                                      setSelectedComment(editorComment)
                                    }
                                    className="mt-3 text-blue-600 hover:text-blue-800 font-medium text-sm transition"
                                  >
                                    See More →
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

        {/* Comment Detail Modal */}
        {selectedComment && (
          <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold ibm-plex-sans text-gray-900">
                    Revision Comment Details
                  </h2>
                  {selectedComment.date && (
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(selectedComment.date).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedComment(null)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {selectedComment.revisionType && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <span
                      className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${
                        selectedComment.revisionType === "minor_revision"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {selectedComment.revisionType === "minor_revision"
                        ? "Minor Revision"
                        : "Major Revision"}
                    </span>
                  </div>
                )}
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-justify">
                  {selectedComment.comment}
                </p>
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
                <button
                  onClick={() => setSelectedComment(null)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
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
