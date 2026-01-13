import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllArticles,
  deleteArticleByAdmin,
  getRecommendedReviewers,
  assignReviewers,
} from "../../../api/article.api";
import {
  FaFileAlt,
  FaSpinner,
  FaEye,
  FaTrash,
  FaUser,
  FaSearch,
  FaUserPlus,
  FaTimes,
} from "react-icons/fa";
import Swal from "sweetalert2";

export default function AllArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showReviewerModal, setShowReviewerModal] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [recommendedReviewers, setRecommendedReviewers] = useState([]);
  const [otherReviewers, setOtherReviewers] = useState([]);
  const [reviewersLoading, setReviewersLoading] = useState(false);
  const normalizeId = (id) => (id ? id.toString() : "");

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      setLoading(true);
      try {
        const response = await getAllArticles();
        console.log(response, "jfkjfdk");

        if (isMounted) {
          // Handle nested data structure: response.data.data.articles
          const articlesData =
            response.data?.data?.articles || response.data?.articles || [];
          setArticles(articlesData);
        }
      } catch (error) {
        if (isMounted) {
          if (
            error.response?.status === 401 ||
            error.response?.status === 403
          ) {
            setArticles([]);
          } else {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: error.response?.data?.message || "Failed to fetch articles",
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
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchArticles();

    return () => {
      isMounted = false;
    };
  }, [refresh]);

  const handleOpenReviewerModal = async (article) => {
    setSelectedArticle(article);
    setSelectedReviewers([]);
    setShowReviewerModal(true);
    setReviewersLoading(true);

    try {
      const res = await getRecommendedReviewers(article._id);
      const data = res?.data?.data || {};
      setRecommendedReviewers(data.recommended || []);
      setOtherReviewers(data.others || []);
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
      setRecommendedReviewers([]);
      setOtherReviewers([]);
    } finally {
      setReviewersLoading(false);
    }
  };

  const handleCloseReviewerModal = () => {
    setShowReviewerModal(false);
    setSelectedArticle(null);
    setSelectedReviewers([]);
    setRecommendedReviewers([]);
    setOtherReviewers([]);
  };

  const handleToggleReviewer = (reviewerId) => {
    const id = normalizeId(reviewerId);
    if (!id) return;
    setSelectedReviewers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAssignReviewers = async () => {
    if (!selectedArticle) return;

    try {
      await assignReviewers(selectedArticle._id, selectedReviewers);

      Swal.fire({
        icon: "success",
        title: "Reviewers Assigned!",
        text: `${selectedReviewers.length} reviewer(s) assigned to "${selectedArticle?.title}"`,
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });

      handleCloseReviewerModal();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Assignment Failed",
        text:
          error.response?.data?.message ||
          "Failed to assign reviewers. Please try again.",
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

  const filteredArticles = articles.filter((article) => {
    const query = searchQuery.toLowerCase();
    return (
      article.title?.toLowerCase().includes(query) ||
      article.abstract?.toLowerCase().includes(query) ||
      article.owner?.userId?.name?.toLowerCase().includes(query) ||
      article.authors?.[0]?.name?.toLowerCase().includes(query) ||
      article.status?.toLowerCase().includes(query)
    );
  });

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

  const handleArticleDetails = (id) => {
    navigate(`/dashboard/all-articles/${id}`);
  };

  const handleDeleteArticle = async (id, title) => {
    const result = await Swal.fire({
      title: "Delete Article?",
      html: `Are you sure you want to delete <strong>"${title}"</strong>?<br/>This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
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
        await deleteArticleByAdmin(id);

        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Article has been deleted successfully",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });

        // Refresh articles list
        window.location.reload();
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Delete Failed",
          text: error.response?.data?.message || "Failed to delete article",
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
      <div className="flex items-center justify-center h-64">
        <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (!articles || articles.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <FaFileAlt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No Articles Yet
        </h3>
        <p className="text-gray-500">
          No articles have been submitted to the system
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search articles by title, author, or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        {/* Articles Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Author
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Version
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-gray-200">
                {filteredArticles.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">
                      <FaFileAlt className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">
                        No articles found matching your search
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredArticles.map((article) => (
                    <tr
                      key={article._id}
                      className="hover:bg-gray-50 transition"
                    >
                      {/* Title */}
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {article.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {article.abstract}
                          </p>
                        </div>
                      </td>

                      {/* Author */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <FaUser className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-700">
                            {article.owner?.userId?.name ||
                              article.authors?.[0]?.name ||
                              "Unknown"}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            article.status
                          )}`}
                        >
                          {getStatusLabel(article.status)}
                        </span>
                      </td>

                      {/* Version */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 text-gray-700 text-sm font-semibold rounded-full">
                          {article.version}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(article.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          {/* Assign Reviewers */}
                          <button
                            onClick={() => handleOpenReviewerModal(article)}
                            title="Assign reviewers"
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                          >
                            <FaUserPlus className="w-4 h-4" />
                          </button>

                          {/* View Details */}
                          <button
                            onClick={() => handleArticleDetails(article._id)}
                            title="View details"
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() =>
                              handleDeleteArticle(article._id, article.title)
                            }
                            title="Delete article"
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Assign Reviewers Modal */}
      {showReviewerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Assign Reviewers
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {selectedArticle?.title}
                </p>
              </div>
              <button
                onClick={handleCloseReviewerModal}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              {/* Recommended Reviewers Section */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    Recommended
                  </span>
                  <span className="text-sm text-gray-500">
                    Based on article keywords and expertise
                  </span>
                </h3>
                <div className="space-y-2">
                  {reviewersLoading ? (
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <FaSpinner className="w-4 h-4 animate-spin text-green-600" />
                      Loading recommended reviewers...
                    </div>
                  ) : recommendedReviewers.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No recommended reviewers found for this article.
                    </p>
                  ) : (
                    recommendedReviewers.map((reviewer) => {
                      const reviewerId = normalizeId(reviewer._id || reviewer.id);
                      if (!reviewerId) return null;
                      return (
                        <div
                          key={reviewerId}
                          className={`border rounded-lg p-4 cursor-pointer transition ${
                            selectedReviewers.includes(reviewerId)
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
                                  checked={selectedReviewers.includes(reviewerId)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleReviewer(reviewerId);
                                  }}
                                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                />
                                <div>
                                  <h4 className="font-medium text-gray-900">
                                    {reviewer.name}
                                  </h4>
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
                    })
                  )}
                </div>
              </div>

              {/* Normal Reviewers Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm">
                    All Reviewers
                  </span>
                </h3>
                <div className="space-y-2">
                  {reviewersLoading ? (
                    <div className="flex items-center gap-2 text-gray-500 text-sm">
                      <FaSpinner className="w-4 h-4 animate-spin text-green-600" />
                      Loading reviewers...
                    </div>
                  ) : otherReviewers.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No additional reviewers found.
                    </p>
                  ) : (
                    otherReviewers.map((reviewer) => {
                      const reviewerId = normalizeId(reviewer._id || reviewer.id);
                      if (!reviewerId) return null;
                      return (
                        <div
                          key={reviewerId}
                          className={`border rounded-lg p-4 cursor-pointer transition ${
                            selectedReviewers.includes(reviewerId)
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
                                  checked={selectedReviewers.includes(reviewerId)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleReviewer(reviewerId);
                                  }}
                                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                />
                                <div>
                                  <h4 className="font-medium text-gray-900">
                                    {reviewer.name}
                                  </h4>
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
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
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
