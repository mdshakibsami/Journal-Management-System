import React, { useEffect, useState } from "react";
import { getAllArticles } from "../../../api/article.api";
import { FaFileAlt, FaClock, FaSpinner } from "react-icons/fa";
import Swal from "sweetalert2";

export default function ArticlesList({ refresh }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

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
            }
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

  const handlePageChange = async (page) => {
    setLoading(true);
    try {
      const response = await getAllArticles({ page, limit: 10 });
      setArticles(response.data.data.articles || []);
      setPagination(response.data.data.pagination || pagination);
    } catch (error) {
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
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { color: "bg-blue-100 text-blue-800", label: "Submitted" },
      editor_assigned: {
        color: "bg-purple-100 text-purple-800",
        label: "Editor Assigned",
      },
      under_review: {
        color: "bg-yellow-100 text-yellow-800",
        label: "Under Review",
      },
      revision_required: {
        color: "bg-orange-100 text-orange-800",
        label: "Revision Required",
      },
      revised: { color: "bg-cyan-100 text-cyan-800", label: "Revised" },
      accepted: { color: "bg-green-100 text-green-800", label: "Accepted" },
      rejected: { color: "bg-red-100 text-red-800", label: "Rejected" },
      published: {
        color: "bg-emerald-100 text-emerald-800",
        label: "Published",
      },
    };

    const config = statusConfig[status] || {
      color: "bg-gray-100 text-gray-800",
      label: status,
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${config.color}`}
      >
        {config.label}
      </span>
    );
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
          Submit your first article to get started
        </p>
      </div>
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
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {article.abstract}
                </p>
              </div>
              <div className="ml-4">{getStatusBadge(article.status)}</div>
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
    </div>
  );
}
