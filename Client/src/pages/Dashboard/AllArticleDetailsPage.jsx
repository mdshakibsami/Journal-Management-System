import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getArticleDetails, removeReviewer } from "../../api/article.api";
import {
  FaSpinner,
  FaArrowLeft,
  FaCalendar,
  FaUser,
  FaFileAlt,
  FaDownload,
  FaUsers,
  FaClock,
  FaTrash,
  FaCheckCircle,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { ENV } from "../../utils/env";

export default function AllArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticleDetails = async () => {
      setLoading(true);
      try {
        const response = await getArticleDetails(id);
        setArticle(response.data.data || response.data);
        console.log(response.data.data);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text:
            error.response?.data?.message || "Failed to fetch article details",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });
        navigate("/dashboard/all-articles");
      } finally {
        setLoading(false);
      }
    };

    fetchArticleDetails();
  }, [id, navigate]);

  const getStatusColor = (status) => {
    const statusColors = {
      submitted: "bg-blue-100 text-blue-800",
      editor_assigned: "bg-purple-100 text-purple-800",
      under_review: "bg-yellow-100 text-yellow-800",
      revision_required: "bg-orange-100 text-orange-800",
      revised: "bg-cyan-100 text-cyan-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      published: "bg-emerald-100 text-emerald-800",
    };
    return statusColors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabel = (status) => {
    const labels = {
      submitted: "Submitted",
      editor_assigned: "Editor Assigned",
      under_review: "Under Review",
      revision_required: "Revision Required",
      revised: "Revised",
      accepted: "Accepted",
      rejected: "Rejected",
      published: "Published",
    };
    return labels[status] || status;
  };

  const handleRemoveReviewer = async (reviewerId, reviewerName) => {
    const result = await Swal.fire({
      title: "Remove Reviewer?",
      html: `Are you sure you want to remove <strong>${reviewerName}</strong> from this article?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, remove",
      cancelButtonText: "Cancel",
      customClass: {
        popup: "rounded-lg",
        title: "text-lg",
        htmlContainer: "text-sm",
      },
      didOpen: (popup) => {
        popup.style.padding = "1.5rem";
      },
    });

    if (result.isConfirmed) {
      try {
        await removeReviewer(id, reviewerId);

        Swal.fire({
          icon: "success",
          title: "Removed!",
          text: `${reviewerName} has been removed from this article`,
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });

        // Refresh article details
        const response = await getArticleDetails(id);
        setArticle(response.data.data || response.data);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Remove Failed",
          text: error.response?.data?.message || "Failed to remove reviewer",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (!article) {
    return null;
  }

  const manuscriptUrl = article.manuscriptFile
    ? `${ENV.BACKEND_URL}/${article.manuscriptFile}`
    : null;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header with Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/all-articles")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition mb-4"
        >
          <FaArrowLeft />
          <span>Back to All Articles</span>
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Article Details</h1>
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
              article.status
            )}`}
          >
            {getStatusLabel(article.status)}
          </span>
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
            {article.owner?.userId && (
              <div className="flex items-center gap-2">
                <FaUser className="w-4 h-4" />
                <span>
                  Owner:{" "}
                  {article.owner.userId.name || article.owner.userId.username}
                </span>
              </div>
            )}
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

        {/* Assigned Reviewers Section */}
        {article.assignedReviewers && article.assignedReviewers.length > 0 && (
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaUsers className="w-5 h-5" />
              Assigned Reviewers
            </h3>
            <div className="space-y-4">
              {article.assignedReviewers.map((reviewer, index) => (
                <div
                  key={index}
                  className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"
                >
                  <div className="flex items-start gap-3">
                    <FaUser className="w-4 h-4 text-blue-600 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">
                            {reviewer.userId?.name ||
                              reviewer.userId?.username ||
                              "Unknown"}
                          </p>
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              reviewer.review
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {reviewer.review ? "Completed" : "Pending"}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            handleRemoveReviewer(
                              reviewer.userId?._id,
                              reviewer.userId?.name ||
                                reviewer.userId?.username ||
                                "Unknown"
                            )
                          }
                          title="Remove reviewer"
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <FaTrash className="w-4 h-4" />
                        </button>
                      </div>

                      {reviewer.userId?.email && (
                        <p className="text-sm text-gray-600 mb-2">
                          {reviewer.userId.email}
                        </p>
                      )}

                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                        <FaClock className="w-3 h-3" />
                        <span>
                          Assigned:{" "}
                          {new Date(reviewer.assignedAt).toLocaleString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>

                      {/* Review Details */}
                      {reviewer.review ? (
                        <div className="mt-3 p-3 bg-white rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 mb-2">
                            <FaCheckCircle className="text-green-600" />
                            <p className="font-semibold text-sm text-gray-900">
                              Review Submitted
                            </p>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium text-gray-700">
                                Recommendation:
                              </span>
                              <span
                                className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                                  reviewer.review.recommendation === "accept"
                                    ? "bg-green-100 text-green-700"
                                    : reviewer.review.recommendation ===
                                      "reject"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-orange-100 text-orange-700"
                                }`}
                              >
                                {reviewer.review.recommendation
                                  ?.replace(/_/g, " ")
                                  .toUpperCase()}
                              </span>
                            </div>

                            {reviewer.review.commentsToAuthor && (
                              <div>
                                <p className="font-medium text-gray-700">
                                  Comments to Author:
                                </p>
                                <p className="text-gray-600 mt-1 pl-2 border-l-2 border-gray-300">
                                  {reviewer.review.commentsToAuthor}
                                </p>
                              </div>
                            )}

                            {reviewer.review.commentsToEditor && (
                              <div>
                                <p className="font-medium text-gray-700">
                                  Comments to Editor (Private):
                                </p>
                                <p className="text-gray-600 mt-1 pl-2 border-l-2 border-gray-300">
                                  {reviewer.review.commentsToEditor}
                                </p>
                              </div>
                            )}

                            {reviewer.review.reviewFile && (
                              <div>
                                <p className="font-medium text-gray-700">
                                  Review File:
                                </p>
                                <p className="text-gray-600">
                                  {reviewer.review.reviewFile}
                                </p>
                              </div>
                            )}

                            <div className="text-xs text-gray-500 pt-2 border-t border-gray-200">
                              Submitted:{" "}
                              {new Date(
                                reviewer.review.createdAt
                              ).toLocaleString()}
                              {reviewer.review.updatedAt !==
                                reviewer.review.createdAt && (
                                <span>
                                  {" "}
                                  • Updated:{" "}
                                  {new Date(
                                    reviewer.review.updatedAt
                                  ).toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <div className="flex items-center gap-2">
                            <FaClock className="text-yellow-600" />
                            <p className="text-sm text-yellow-700 font-medium">
                              Awaiting review submission
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Reviewers Assigned Yet */}
        {(!article.assignedReviewers ||
          article.assignedReviewers.length === 0) && (
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaUsers className="w-5 h-5" />
              Assigned Reviewers
            </h3>
            <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
              <FaUsers className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No reviewers assigned yet</p>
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

        {/* History Section */}
        {article.history && article.history.length > 0 && (
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Article History
            </h3>
            <div className="space-y-3">
              {article.history.map((entry, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div>
                    <p className="font-medium text-gray-900">{entry.action}</p>
                    <p className="text-sm text-gray-600">{entry.comment}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(entry.date).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
