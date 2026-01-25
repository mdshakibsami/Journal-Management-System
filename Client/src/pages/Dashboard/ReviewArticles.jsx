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
import Swal from "sweetalert2";
import { getMyAssignedArticles } from "../../api/article.api";

export default function ReviewArticles() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignedArticles();
  }, []);

  const fetchAssignedArticles = async () => {
    try {
      setLoading(true);
      const response = await getMyAssignedArticles();
      setArticles(response.data?.data || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Failed to fetch assigned articles",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: "bg-blue-100 text-blue-800",
      under_review: "bg-yellow-100 text-yellow-800",
      revision_required: "bg-orange-100 text-orange-800",
      revised: "bg-purple-100 text-purple-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      published: "bg-indigo-100 text-indigo-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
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
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FaFileAlt className="text-2xl text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">My Review Articles</h1>
        </div>
        <p className="text-gray-600">
          Articles assigned to you for review
        </p>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="text-4xl text-blue-600 animate-spin" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <FaFileAlt className="text-5xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Articles Assigned
          </h3>
          <p className="text-gray-500">
            You haven't been assigned any articles to review yet.
          </p>
        </div>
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
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(article.status)}`}>
                      {article.status.replace(/_/g, " ").toUpperCase()}
                    </span>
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
  );
}
