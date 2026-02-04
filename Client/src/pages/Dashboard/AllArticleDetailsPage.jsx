import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getArticleDetails,
  removeReviewer,
  getRecommendedReviewers,
  assignReviewers,
  acceptArticle,
  requestRevision,
  rejectArticle,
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
  FaBan,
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
  const [invitationDeadline, setInvitationDeadline] = useState("");
  const [reviewDeadline, setReviewDeadline] = useState("");
  const [allReviewers, setAllReviewers] = useState([]);
  const [reviewersLoading, setReviewersLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accepting, setAccepting] = useState(false);
  const [requestingRevision, setRequestingRevision] = useState(false);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [revisionType, setRevisionType] = useState("");
  const [revisionComments, setRevisionComments] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectMessage, setRejectMessage] = useState("");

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
    // Set default deadlines (7 days for invitation, 17 days for review)
    const today = new Date();
    const inviteDate = new Date(today);
    inviteDate.setDate(inviteDate.getDate() + 7);
    const reviewDate = new Date(today);
    reviewDate.setDate(reviewDate.getDate() + 17);
    setInvitationDeadline(inviteDate.toISOString().slice(0, 16));
    setReviewDeadline(reviewDate.toISOString().slice(0, 16));
    setShowReviewerModal(true);
    await fetchReviewers();
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    return now.toISOString().slice(0, 16);
  };

  const handleSearchReviewers = async () => {
    await fetchReviewers(searchQuery.trim());
  };

  const handleCloseReviewerModal = () => {
    setShowReviewerModal(false);
    setSelectedReviewers([]);
    setAllReviewers([]);
    setSearchQuery("");
    setInvitationDeadline("");
    setReviewDeadline("");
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
    if (!invitationDeadline || !reviewDeadline) {
      Swal.fire({
        icon: "warning",
        title: "Missing Deadlines",
        text: "Please set both invitation and review deadlines",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      return;
    }

    // Validate deadlines
    const invitationDate = new Date(invitationDeadline);
    const reviewDate = new Date(reviewDeadline);
    const now = new Date();

    if (invitationDate < now) {
      Swal.fire({
        icon: "error",
        title: "Invalid Invitation Deadline",
        text: "Invitation deadline cannot be in the past.",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      return;
    }

    if (reviewDate <= invitationDate) {
      Swal.fire({
        icon: "error",
        title: "Invalid Review Deadline",
        text: "Review deadline must be after the invitation deadline.",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      return;
    }

    try {
      const reviewersData = selectedReviewers.map((reviewerId) => ({
        reviewerId,
        invitationDeadline: new Date(invitationDeadline).toISOString(),
        reviewDeadline: new Date(reviewDeadline).toISOString(),
      }));

      await assignReviewers(id, reviewersData);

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

  const handleOpenRevisionModal = () => {
    setRevisionType("");
    setRevisionComments("");
    setShowRevisionModal(true);
  };

  const handleCloseRevisionModal = () => {
    setShowRevisionModal(false);
    setRevisionType("");
    setRevisionComments("");
  };

  const handleSubmitRevision = async () => {
    if (requestingRevision) return;

    if (!revisionType) {
      Swal.fire({
        icon: "warning",
        title: "Revision Type Required",
        text: "Please select either Minor or Major revision.",
        customClass: { popup: "rounded-lg" },
      });
      return;
    }

    if (!revisionComments.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Comments Required",
        text: "Please provide comments explaining the required revisions.",
        customClass: { popup: "rounded-lg" },
      });
      return;
    }

    // Console log the inputs
    console.log("=== Revision Request ===");
    console.log("Revision Type:", revisionType);
    console.log("Comments to Author:", revisionComments);
    console.log("Article ID:", id);
    console.log("========================");

    try {
      setRequestingRevision(true);
      await requestRevision(id, revisionComments.trim(), revisionType);

      const response = await getArticleDetails(id);
      setArticle(response.data.data || response.data);

      handleCloseRevisionModal();

      Swal.fire({
        icon: "success",
        title: "Revision Requested",
        text: `The author has been asked to make ${revisionType === "minor_revision" ? "minor" : "major"} revisions.`,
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

  // Reject handlers
  const handleOpenRejectModal = () => {
    setRejectMessage("");
    setShowRejectModal(true);
  };

  const handleCloseRejectModal = () => {
    setShowRejectModal(false);
    setRejectMessage("");
  };

  const handleSubmitReject = async () => {
    if (rejecting) return;

    if (!rejectMessage.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Message Required",
        text: "Please provide a rejection message explaining the reason.",
        customClass: { popup: "rounded-lg" },
      });
      return;
    }

    try {
      setRejecting(true);
      await rejectArticle(id, rejectMessage.trim());

      const response = await getArticleDetails(id);
      setArticle(response.data.data || response.data);

      handleCloseRejectModal();

      Swal.fire({
        icon: "success",
        title: "Article Rejected",
        text: "The article has been rejected and the author has been notified via email.",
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
        title: "Failed to reject",
        text: error.response?.data?.message || "Could not reject the article",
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
      setRejecting(false);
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

              {/* Reject button */}
              <button
                onClick={handleOpenRejectModal}
                disabled={
                  rejecting ||
                  article.status === "rejected" ||
                  article.status === "accepted" ||
                  article.status === "published"
                }
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${
                  rejecting ||
                  article.status === "rejected" ||
                  article.status === "accepted" ||
                  article.status === "published"
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                <FaBan />
                {rejecting ? "Rejecting..." : "Reject"}
              </button>

              {/* Revision required */}
              <button
                onClick={handleOpenRevisionModal}
                disabled={
                  requestingRevision ||
                  article.status === "rejected" ||
                  article.status === "accepted" ||
                  article.status === "published"
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  requestingRevision ||
                  article.status === "rejected" ||
                  article.status === "accepted" ||
                  article.status === "published"
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
              >
                {requestingRevision ? "Sending..." : "Request Revision"}
              </button>

              {/* Accept button */}
              <button
                onClick={handleAcceptArticle}
                disabled={
                  accepting ||
                  article.status === "rejected" ||
                  article.status === "accepted" ||
                  article.status === "published"
                }
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                  accepting ||
                  article.status === "rejected" ||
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
                    className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition"
                  >
                    {/* Header: Reviewer Info + Status */}
                    <div className="flex items-start gap-3 mb-4">
                      <FaUser className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <p className="font-semibold text-gray-900 text-base">
                            {reviewer.userId?.name ||
                              reviewer.userId?.username ||
                              "Unknown"}
                          </p>
                          <span className="text-xs text-gray-500">
                            ({reviewer.userId?.username})
                          </span>
                        </div>
                        {reviewer.userId?.email && (
                          <p className="text-sm text-gray-600 mb-2">
                            {reviewer.userId.email}
                          </p>
                        )}
                        {reviewer.userId?.expertise &&
                          reviewer.userId.expertise.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {reviewer.userId.expertise.map((exp, i) => (
                                <span
                                  key={i}
                                  className="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full"
                                >
                                  {exp}
                                </span>
                              ))}
                            </div>
                          )}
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
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition flex-shrink-0"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Invitation Status Section */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 pb-4 border-b border-gray-200">
                      {/* Invitation Response Status */}
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">
                          Invitation Status
                        </p>
                        <div className="flex items-center gap-2">
                          {reviewer.invitationResponse === "accepted" ? (
                            <>
                              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                              <span className="text-sm font-semibold text-green-700">
                                Accepted
                              </span>
                            </>
                          ) : reviewer.invitationResponse === "rejected" ? (
                            <>
                              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                              <span className="text-sm font-semibold text-red-700">
                                Rejected
                              </span>
                            </>
                          ) : reviewer.invitationResponse === "expired" ? (
                            <>
                              <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                              <span className="text-sm font-semibold text-gray-700">
                                Expired
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                              <span className="text-sm font-semibold text-yellow-700">
                                Pending
                              </span>
                            </>
                          )}
                          {reviewer.respondedAt && (
                            <span className="text-xs text-gray-500 ml-auto">
                              {new Date(
                                reviewer.respondedAt,
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Review Status */}
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">
                          Review Status
                        </p>
                        <div className="flex items-center gap-2">
                          {reviewer.status === "completed" ? (
                            <>
                              <FaCheckCircle className="text-green-600" />
                              <span className="text-sm font-semibold text-green-700">
                                Completed
                              </span>
                            </>
                          ) : reviewer.status === "accepted" ? (
                            <>
                              <FaClock className="text-blue-600" />
                              <span className="text-sm font-semibold text-blue-700">
                                Awaiting Review
                              </span>
                            </>
                          ) : reviewer.status === "rejected" ? (
                            <>
                              <FaTimes className="text-red-600" />
                              <span className="text-sm font-semibold text-red-700">
                                Not Reviewing
                              </span>
                            </>
                          ) : (
                            <>
                              <FaClock className="text-yellow-600" />
                              <span className="text-sm font-semibold text-yellow-700">
                                Pending Response
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Deadlines Section */}
                    {(reviewer.invitationDeadline ||
                      reviewer.reviewDeadline) && (
                      <div className="space-y-2 mb-4 pb-4 border-b border-gray-200">
                        {reviewer.invitationDeadline && (
                          <div className="flex items-center gap-2 text-sm">
                            <FaCalendar className="text-orange-500 w-4 h-4 flex-shrink-0" />
                            <span className="text-gray-700">
                              <span className="font-medium">
                                Invitation Deadline:
                              </span>{" "}
                              {new Date(
                                reviewer.invitationDeadline,
                              ).toLocaleString("en-US", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {new Date() >
                              new Date(reviewer.invitationDeadline) && (
                              <span className="text-xs text-orange-600 font-semibold">
                                (Passed)
                              </span>
                            )}
                          </div>
                        )}

                        {reviewer.reviewDeadline &&
                          reviewer.invitationResponse === "accepted" && (
                            <div className="flex items-center gap-2 text-sm">
                              <FaCalendar className="text-red-500 w-4 h-4 flex-shrink-0" />
                              <span className="text-gray-700">
                                <span className="font-medium">
                                  Review Deadline:
                                </span>{" "}
                                {new Date(
                                  reviewer.reviewDeadline,
                                ).toLocaleString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                              {new Date() >
                                new Date(reviewer.reviewDeadline) && (
                                <span className="text-xs text-red-600 font-semibold">
                                  (Overdue)
                                </span>
                              )}
                            </div>
                          )}

                        {reviewer.assignedAt && (
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <FaClock className="w-3 h-3 flex-shrink-0" />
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
                        )}
                      </div>
                    )}

                    {/* Review Content Section */}
                    {reviewer.review ? (
                      <div className="space-y-3 p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2">
                          <FaCheckCircle className="text-green-600 w-5 h-5" />
                          <p className="font-semibold text-green-800">
                            Review Submitted
                          </p>
                          <span className="text-xs text-gray-500 ml-auto">
                            {new Date(
                              reviewer.review.createdAt,
                            ).toLocaleString()}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {/* Recommendation */}
                          <div className="flex items-start gap-3">
                            <span className="text-sm font-medium text-gray-700 min-w-fit">
                              Recommendation:
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${
                                reviewer.review.recommendation === "accept"
                                  ? "bg-green-100 text-green-800"
                                  : reviewer.review.recommendation === "reject"
                                    ? "bg-red-100 text-red-800"
                                    : reviewer.review.recommendation ===
                                        "minor_revision"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-orange-100 text-orange-800"
                              }`}
                            >
                              {reviewer.review.recommendation
                                ?.replace(/_/g, " ")
                                .toUpperCase()}
                            </span>
                          </div>

                          {/* Comments to Author */}
                          {reviewer.review.commentsToAuthor && (
                            <div>
                              <p className="text-sm font-semibold text-gray-800 mb-2">
                                📝 Comments to Author:
                              </p>
                              <div className="text-sm text-gray-700 bg-white p-3 rounded border border-green-100">
                                {reviewer.review.commentsToAuthor}
                              </div>
                            </div>
                          )}

                          {/* Comments to Editor */}
                          {reviewer.review.commentsToEditor && (
                            <div>
                              <p className="text-sm font-semibold text-gray-800 mb-2">
                                🔒 Private Comments to Editor:
                              </p>
                              <div className="text-sm text-gray-700 bg-white p-3 rounded border border-green-100">
                                {reviewer.review.commentsToEditor}
                              </div>
                            </div>
                          )}

                          {/* Review File */}
                          {reviewer.review.reviewFile && (
                            <div className="flex items-center gap-2 text-sm">
                              <FaFileAlt className="text-blue-600 flex-shrink-0" />
                              <span className="text-gray-700 font-medium">
                                Review File:
                              </span>
                              <a
                                href={reviewer.review.reviewFile}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 underline flex items-center gap-1"
                              >
                                {reviewer.review.reviewFile.split("/").pop()}
                                <FaDownload className="w-3 h-3" />
                              </a>
                            </div>
                          )}

                          {/* Update Timestamp */}
                          {reviewer.review.updatedAt !==
                            reviewer.review.createdAt && (
                            <div className="text-xs text-gray-500 pt-2 border-t border-green-200">
                              Last updated:{" "}
                              {new Date(
                                reviewer.review.updatedAt,
                              ).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : reviewer.invitationResponse === "rejected" ? (
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex items-center gap-2">
                          <FaTimes className="text-red-600 w-5 h-5" />
                          <p className="text-sm text-red-700 font-medium">
                            Reviewer declined to review this article
                          </p>
                        </div>
                      </div>
                    ) : reviewer.invitationResponse === "accepted" ? (
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2">
                          <FaClock className="text-blue-600 w-5 h-5" />
                          <p className="text-sm text-blue-700 font-medium">
                            Review accepted - awaiting submission
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-2">
                          <FaClock className="text-yellow-600 w-5 h-5" />
                          <p className="text-sm text-yellow-700 font-medium">
                            Awaiting invitation response
                          </p>
                        </div>
                      </div>
                    )}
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
        <div className="fixed inset-0 bg-black  bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-gray-900 truncate">
                  Assign Reviewers
                </h2>
                <p className="text-sm text-gray-600 mt-1 truncate">
                  {article.title}
                </p>
              </div>
              <button
                onClick={handleCloseReviewerModal}
                className="text-gray-400 hover:text-gray-600 transition ml-4 shrink-0"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 min-h-0">
              {/* Search Section */}
              <div className="bg-white px-6 py-4 border-b border-gray-200 shrink-0">
                <div className="flex gap-3">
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
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shrink-0 font-medium"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Reviewers List - Scrollable */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {reviewersLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="text-center">
                      <FaSpinner className="w-6 h-6 animate-spin text-green-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">
                        Loading reviewers...
                      </p>
                    </div>
                  </div>
                ) : allReviewers.length === 0 ? (
                  <div className="flex items-center justify-center h-32">
                    <p className="text-sm text-gray-500">
                      No reviewers found. Try a different search.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {allReviewers.map((reviewer) => {
                      const reviewerId = normalizeId(
                        reviewer._id || reviewer.id,
                      );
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
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 flex-wrap">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() =>
                                    handleToggleReviewer(reviewerId)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500 shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-medium text-gray-900 truncate">
                                      {reviewer.name ||
                                        reviewer.username ||
                                        "Unknown"}
                                    </h4>
                                    {reviewer.recommended && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 shrink-0">
                                        <FaStar className="w-3 h-3" />{" "}
                                        Recommended
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1 truncate">
                                    {(reviewer.expertise || []).length > 0
                                      ? reviewer.expertise.join(", ")
                                      : "No expertise listed"}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1 truncate">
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

              {/* Deadlines Section */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 shrink-0">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Set Review Deadlines
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Invitation Deadline *
                    </label>
                    <input
                      type="datetime-local"
                      min={getMinDateTime()}
                      value={invitationDeadline}
                      onChange={(e) => setInvitationDeadline(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Reviewers must accept by this date
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Review Deadline *
                    </label>
                    <input
                      type="datetime-local"
                      min={getMinDateTime()}
                      value={reviewDeadline}
                      onChange={(e) => setReviewDeadline(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Reviews must be completed by this date
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-white px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3 shrink-0 flex-wrap">
                <p className="text-sm text-gray-600">
                  {selectedReviewers.length} reviewer(s) selected
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleCloseReviewerModal}
                    className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAssignReviewers}
                    disabled={selectedReviewers.length === 0}
                    className={`px-4 py-2 rounded-lg transition font-medium ${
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
        </div>
      )}

      {/* Revision Request Modal */}
      {showRevisionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            {/* Modal Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Request Revision
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Ask the author to revise their manuscript
                </p>
              </div>
              <button
                onClick={handleCloseRevisionModal}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Revision Type Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Revision Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Minor Revision */}
                  <label
                    className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
                      revisionType === "minor_revision"
                        ? "border-yellow-500 bg-yellow-50"
                        : "border-gray-200 hover:border-yellow-300 hover:bg-yellow-50/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="revisionType"
                      value="minor_revision"
                      checked={revisionType === "minor_revision"}
                      onChange={(e) => setRevisionType(e.target.value)}
                      className="mt-1 w-4 h-4 text-yellow-500 focus:ring-yellow-500"
                    />
                    <div>
                      <span className="font-medium text-gray-900 block">
                        Minor Revision
                      </span>
                      <span className="text-xs text-gray-500">
                        Small changes, formatting, clarifications
                      </span>
                    </div>
                  </label>

                  {/* Major Revision */}
                  <label
                    className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
                      revisionType === "major_revision"
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 hover:border-orange-300 hover:bg-orange-50/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="revisionType"
                      value="major_revision"
                      checked={revisionType === "major_revision"}
                      onChange={(e) => setRevisionType(e.target.value)}
                      className="mt-1 w-4 h-4 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <span className="font-medium text-gray-900 block">
                        Major Revision
                      </span>
                      <span className="text-xs text-gray-500">
                        Significant rewrite, new analysis needed
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Comments to Author */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Comments to Author <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={revisionComments}
                  onChange={(e) => setRevisionComments(e.target.value)}
                  placeholder="Explain the required revisions in detail. Be specific about what needs to be changed or improved..."
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition resize-none text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This message will be visible to the author
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={handleCloseRevisionModal}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRevision}
                disabled={requestingRevision}
                className={`px-4 py-2 rounded-lg transition font-medium flex items-center gap-2 ${
                  requestingRevision
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-orange-500 text-white hover:bg-orange-600"
                }`}
              >
                {requestingRevision ? (
                  <>
                    <FaSpinner className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Revision Request"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Article Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            {/* Modal Header */}
            <div className="bg-red-50 px-6 py-4 border-b border-red-200 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-xl font-semibold text-red-900">
                  Reject Article
                </h2>
                <p className="text-sm text-red-600 mt-1">
                  This action will notify the author via email
                </p>
              </div>
              <button
                onClick={handleCloseRejectModal}
                className="text-red-400 hover:text-red-600 transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Rejection Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectMessage}
                  onChange={(e) => setRejectMessage(e.target.value)}
                  placeholder="Explain the reason for rejection. This message will be sent to the author via email..."
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition resize-none text-sm"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Provide constructive feedback to help the author understand
                  the decision
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                onClick={handleCloseRejectModal}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReject}
                disabled={rejecting}
                className={`px-4 py-2 rounded-lg transition font-medium flex items-center gap-2 ${
                  rejecting
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-red-600 text-white hover:bg-red-700"
                }`}
              >
                {rejecting ? (
                  <>
                    <FaSpinner className="w-4 h-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <FaBan className="w-4 h-4" />
                    Reject Article
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
