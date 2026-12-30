import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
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

  const fetchAssignedArticles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getMyAssignedArticles();
      setArticles(response.data?.data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message:
          getApiErrorMessage(error, "Failed to fetch assigned articles"),
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchAssignedArticles();
  }, [fetchAssignedArticles]);

  const getReviewStatusBadge = (status) => {
    if (status === "completed") {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-navy-soft text-navy text-xs font-semibold">
          <FaCheckCircle />
          Review Completed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-warning-soft text-warning text-xs font-semibold">
        <FaClock />
        Review Pending
      </span>
    );
  };

  return (
    <>
      <div className="p-5 sm:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-navy" />
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">My Review Articles</h1>
        </div>
        <p className="text-muted">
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
              className="bg-white border border-hairline rounded-lg p-5 sm:p-6 hover:shadow-none transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-navy mb-3 line-clamp-2">
                    {article.title}
                  </h3>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <StatusBadge status={article.status} />
                    {getReviewStatusBadge(article.myReviewStatus)}
                    <span className="px-3 py-1 rounded-full bg-paper text-navy text-xs font-semibold">
                      Version {article.version}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <FaCalendar className="text-muted/70" />
                      <span>
                        Submitted: {new Date(article.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {article.assignedAt && (
                      <div className="flex items-center gap-2 text-sm text-muted">
                        <FaClock className="text-muted/70" />
                        <span>
                          Assigned: {new Date(article.assignedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-hairline">
                <button
                  onClick={() => navigate(`/dashboard/review-article-details/${article._id}`)}
                  className="flex items-center gap-2 bg-navy hover:bg-navy-hover text-white px-4 py-2 rounded-md font-medium transition"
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
        <div className="mt-8 bg-navy-soft rounded-lg p-5 sm:p-6 border border-hairline">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-muted font-medium">Total Assigned</p>
              <p className="text-3xl font-semibold text-navy">{articles.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted font-medium">Pending Reviews</p>
              <p className="text-3xl font-semibold text-warning">
                {articles.filter((a) => a.myReviewStatus === "pending").length}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted font-medium">Completed Reviews</p>
              <p className="text-3xl font-semibold text-navy">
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
