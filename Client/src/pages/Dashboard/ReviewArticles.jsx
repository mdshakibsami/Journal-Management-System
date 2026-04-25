import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFileAlt,
  FaSpinner,
  FaEye,
  FaPlusCircle,
  FaCalendar,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";
import { getMyAssignedArticles } from "../../api/article.api";
import StatusBadge from "../../components/Shared/StatusBadge";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import EmptyState from "../../components/Shared/EmptyState";
import { useAlert } from "../../hooks/useModals";

export default function ReviewArticles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    fetchAssignedArticles();
  }, []);

  const fetchAssignedArticles = async () => {
    try {
      setLoading(true);
      const response = await getMyAssignedArticles();
      setArticles(response.data?.data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message:
          error.response?.data?.message || "Failed to fetch assigned articles",
      });
    } finally {
      setLoading(false);
    }
  };

  const getReviewStatusBadge = (status) => {
    if (status === "completed") {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">
          <FaCheckCircle />
          Review Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">
        <FaClock />
        Review Pending
      </span>
    );
  };

  return (
    <>
      <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-blue-600" />
          <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">My Review Articles</h1>
        </div>
        <p className="text-gray-600">
          Articles assigned to you for review
        </p>
      </div>

      {/* Loading State */}
      {loading ? (
        <LoadingSpinner />
      ) : articles.length === 0 ? (
        <EmptyState
          icon={FaFileAlt}
          title="No Articles Assigned"
          description="You haven't been assigned any articles to review yet."
        />
      ) : (
        <div className="grid gap-6">
          {articles.map((article) => (
            <div
              key={article._id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {article.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <StatusBadge status={article.status} />
                    {getReviewStatusBadge(article.myReviewStatus)}
                    <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-semibold">
                      Version {article.version}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FaCalendar className="text-gray-400" />
                      <span>
                        Submitted: {new Date(article.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {article.assignedAt && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaClock className="text-gray-400" />
                        <span>
                          Assigned: {new Date(article.assignedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => navigate(`/dashboard/review-article-details/${article._id}`)}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
                >
                  <FaEye />
                  See Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Footer */}
      {!loading && articles.length > 0 && (
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Assigned</p>
              <p className="text-3xl font-bold text-blue-600">{articles.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Pending Reviews</p>
              <p className="text-3xl font-bold text-yellow-600">
                {articles.filter((a) => a.myReviewStatus === "pending").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Completed Reviews</p>
              <p className="text-3xl font-bold text-green-600">
                {articles.filter((a) => a.myReviewStatus === "completed").length}
              </p>
            </div>
          </div>
        </div>
      )}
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
