import React, { useEffect, useState } from "react";
import { getAllArticles } from "../../../api/article.api";
import { FaFileAlt, FaClock } from "react-icons/fa";
import StatusBadge from "../../Shared/StatusBadge";
import LoadingSpinner from "../../Shared/LoadingSpinner";
import EmptyState from "../../Shared/EmptyState";
import AlertModal from "../../Shared/AlertModal";
import { useAlert } from "../../../hooks/useModals";

export default function ArticlesList({ refresh }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      setLoading(true);
      try {
        const response = await getAllArticles({ page: 1, limit: 10 });

        if (isMounted) {
          setArticles(response.data.data.articles || []);
          setPagination(
            response.data.data.pagination || {
              page: 1,
              limit: 10,
              total: 0,
              pages: 0,
            },
          );
        }
      } catch (error) {
        if (isMounted) {
          // Handle 403 or authorization errors silently - just show empty state
          if (
            error.response?.status === 403 ||
            error.response?.status === 401
          ) {
            setArticles([]);
          } else {
            showAlert({
              type: "error",
              title: "Error",
              message:
                error.response?.data?.message || "Failed to fetch articles",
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

  const handlePageChange = async (page) => {
    setLoading(true);
    try {
      const response = await getAllArticles({ page, limit: 10 });
      setArticles(response.data.data.articles || []);
      setPagination(response.data.data.pagination || pagination);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch articles",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!articles || articles.length === 0) {
    return (
      <EmptyState
        icon={FaFileAlt}
        title="No Articles Yet"
        description="Submit your first article to get started"
      />
    );
  }

  return (
    <div>
      {/* Articles List */}
      <div className="space-y-4">
        {articles?.map((article) => (
          <div
            key={article._id}
            className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold ibm-plex-sans text-gray-900 mb-2">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {article.abstract}
                </p>
              </div>
              <div className="ml-4">
                <StatusBadge status={article.status} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {article.keywords?.map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                >
                  {keyword}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <FaClock className="w-4 h-4" />
                  {new Date(article.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  Version {article.version}
                </span>
              </div>
              <button className="text-green-600 hover:text-green-700 font-medium">
                View Details →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination?.pages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.pages}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Alert Modal */}
      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />
    </div>
  );
}
