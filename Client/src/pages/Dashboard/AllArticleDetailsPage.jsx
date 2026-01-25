import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getArticleDetails,
  removeReviewer,
  getRecommendedReviewers,
  assignReviewers,
  acceptArticle,
  requestRevision,
} from "../../api/article.api";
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
  FaUserPlus,
  FaTimes,
  FaSearch,
  FaStar,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { ENV } from "../../utils/env";

export default function AllArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewerModal, setShowReviewerModal] = useState(false);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [allReviewers, setAllReviewers] = useState([]);
  const [reviewersLoading, setReviewersLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accepting, setAccepting] = useState(false);
  const [requestingRevision, setRequestingRevision] = useState(false);

  const normalizeId = (value) => (value ? value.toString() : "");

  useEffect(() => {
    const fetchArticleDetails = async () => {
      setLoading(true);
      try {
        const response = await getArticleDetails(id);
        setArticle(response.data.data || response.data);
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

  const fetchReviewers = async (query = "") => {
    setReviewersLoading(true);
    try {
      const res = await getRecommendedReviewers(id, query);
      const reviewers = res?.data?.data || res?.data || [];
      setAllReviewers(reviewers);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to load reviewers",
        text:
          error.response?.data?.message ||
          "Could not fetch recommended reviewers",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      setAllReviewers([]);
    } finally {
      setReviewersLoading(false);
    }
  };

  const handleOpenReviewerModal = async () => {
    setSelectedReviewers([]);
    setSearchQuery("");
    setShowReviewerModal(true);
    await fetchReviewers();
  };

  const handleSearchReviewers = async () => {
    await fetchReviewers(searchQuery.trim());
  };

  const handleCloseReviewerModal = () => {
    setShowReviewerModal(false);
    setSelectedReviewers([]);
    setAllReviewers([]);
    setSearchQuery("");
  };

  const handleToggleReviewer = (reviewerId) => {
    const idStr = normalizeId(reviewerId);
    if (!idStr) return;
    setSelectedReviewers((prev) =>
      prev.includes(idStr)
        ? prev.filter((item) => item !== idStr)
        : [...prev, idStr],
    );
  };

  const handleAssignReviewers = async () => {
    if (selectedReviewers.length === 0) return;

    try {
      await assignReviewers(id, selectedReviewers);

      Swal.fire({
        icon: "success",
        title: "Reviewers Assigned!",
        text: `${selectedReviewers.length} reviewer(s) assigned successfully`,
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });

      const response = await getArticleDetails(id);
      setArticle(response.data.data || response.data);
      handleCloseReviewerModal();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Assignment Failed",
        text: error.response?.data?.message || "Failed to assign reviewers",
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

  const handleAcceptArticle = async () => {
    if (accepting) return;

    const result = await Swal.fire({
      title: "Accept this article?",
      text: "This will mark the article as accepted.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16a34a",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, accept",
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

    if (!result.isConfirmed) return;

    try {
      setAccepting(true);
      await acceptArticle(id);

      const response = await getArticleDetails(id);
      setArticle(response.data.data || response.data);

      Swal.fire({
        icon: "success",
        title: "Article accepted",
        text: "The article has been marked as accepted.",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to accept",
        text: error.response?.data?.message || "Could not accept the article",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
    } finally {
      setAccepting(false);
    }
  };

  const handleRequestRevision = async () => {
    if (requestingRevision) return;

    const result = await Swal.fire({
      title: "Request revision?",
      input: "textarea",
      inputLabel: "Message to author",
      inputPlaceholder: "Explain the required revisions...",
      inputAttributes: {
        "aria-label": "Message to author",
      },
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return "Message is required";
        }
        return null;
      },
      showCancelButton: true,
      confirmButtonColor: "#ea580c",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Send request",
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

    if (!result.isConfirmed || !result.value) return;

    const message = result.value.trim();
    try {
      setRequestingRevision(true);
      await requestRevision(id, message);

      const response = await getArticleDetails(id);
      setArticle(response.data.data || response.data);

      Swal.fire({
        icon: "success",
        title: "Revision requested",
        text: "The author has been asked to revise the article.",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to request revision",
        text: error.response?.data?.message || "Could not request a revision",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
    } finally {
      setRequestingRevision(false);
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
    <>
      <div className="p-8 max-w-5xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate("/dashboard/all-articles")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition mb-4"
          >
            <FaArrowLeft />
            <span>Back to All Articles</span>
          </button>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">
              Article Details
            </h1>

            <div className="flex items-center gap-3">
              {/* Status badge */}
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(
                  article.status,
                )}`}
              >
                {getStatusLabel(article.status)}
              </span>

              {/* Revision required */}
              <button
                onClick={handleRequestRevision}
                disabled={
                  requestingRevision ||
                  article.status === "revision_required" ||
                  article.status === "accepted" ||
                  article.status === "published"
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  requestingRevision ||
                  article.status === "revision_required" ||
                  article.status === "accepted" ||
                  article.status === "published"
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
              >
                {requestingRevision ? "Sending..." : "Revision Required"}
              </button>

              {/* Accept button */}
              <button
                onClick={handleAcceptArticle}
                disabled={
                  accepting ||
                  article.status === "accepted" ||
                  article.status === "published"
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  accepting ||
                  article.status === "accepted" ||
                  article.status === "published"
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {accepting ? "Accepting..." : "Accept"}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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
                  <span>{article.owner.userId.username}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Abstract
            </h3>
            <p className="text-gray-700 leading-relaxed">{article.abstract}</p>
          </div>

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

          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FaUsers className="w-5 h-5" />
                Assigned Reviewers
              </h3>
              <button
                onClick={handleOpenReviewerModal}
                title="Assign reviewers"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <FaUserPlus className="w-4 h-4" />
                <span>Assign Reviewers</span>
              </button>
            </div>

            {article.assignedReviewers &&
            article.assignedReviewers.length > 0 ? (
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
                                  "Unknown",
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
                              },
                            )}
                          </span>
                        </div>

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
                                  reviewer.review.createdAt,
                                ).toLocaleString()}
                                {reviewer.review.updatedAt !==
                                  reviewer.review.createdAt && (
                                  <span>
                                    {" "}
                                    • Updated:{" "}
                                    {new Date(
                                      reviewer.review.updatedAt,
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
            ) : (
              <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200">
                <FaUsers className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">No reviewers assigned yet</p>
              </div>
            )}
          </div>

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
                      <p className="font-medium text-gray-900">
                        {entry.action}
                      </p>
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

      {showReviewerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Assign Reviewers
                </h2>
                <p className="text-sm text-gray-600 mt-1">{article.title}</p>
              </div>
              <button
                onClick={handleCloseReviewerModal}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="mb-4 flex gap-3">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search reviewers by name, username, or email"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                  />
                </div>
                <button
                  onClick={handleSearchReviewers}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Search
                </button>
              </div>

              {reviewersLoading ? (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <FaSpinner className="w-4 h-4 animate-spin text-green-600" />
                  Loading reviewers...
                </div>
              ) : allReviewers.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No reviewers found. Try a different search.
                </p>
              ) : (
                <div className="space-y-2">
                  {allReviewers.map((reviewer) => {
                    const reviewerId = normalizeId(reviewer._id || reviewer.id);
                    if (!reviewerId) return null;
                    const isSelected = selectedReviewers.includes(reviewerId);
                    return (
                      <div
                        key={reviewerId}
                        className={`border rounded-lg p-4 cursor-pointer transition ${
                          isSelected
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
                        }`}
                        onClick={() => handleToggleReviewer(reviewerId)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() =>
                                  handleToggleReviewer(reviewerId)
                                }
                                onClick={(e) => e.stopPropagation()}
                                className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="font-medium text-gray-900">
                                    {reviewer.name ||
                                      reviewer.username ||
                                      "Unknown"}
                                  </h4>
                                  {reviewer.recommended && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                                      <FaStar className="w-3 h-3" /> Recommended
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600 mt-1">
                                  {(reviewer.expertise || []).length > 0
                                    ? reviewer.expertise.join(", ")
                                    : "No expertise listed"}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {reviewer.email}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {selectedReviewers.length} reviewer(s) selected
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCloseReviewerModal}
                  className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignReviewers}
                  disabled={selectedReviewers.length === 0}
                  className={`px-4 py-2 rounded-lg transition ${
                    selectedReviewers.length === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-green-600 text-white hover:bg-green-700"
                  }`}
                >
                  Assign Reviewers
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
