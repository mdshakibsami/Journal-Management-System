import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllArticles, deleteArticleByAdmin } from "../../../api/article.api";
import { FaFileAlt, FaEye, FaTrash, FaSearch } from "react-icons/fa";
import StatusBadge from "../../Shared/StatusBadge";
import LoadingSpinner from "../../Shared/LoadingSpinner";
import EmptyState from "../../Shared/EmptyState";
import AlertModal from "../../Shared/AlertModal";
import ConfirmModal from "../../Shared/ConfirmModal";
import { useAlert, useConfirm } from "../../../hooks/useModals";

export default function AllArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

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
            showAlert({
              type: "error",
              title: "Error",
              message: error.response?.data?.message || "Failed to fetch articles"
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

  const handleArticleDetails = (id) => {
    navigate(`/dashboard/all-articles/${id}`);
  };

  const handleDeleteArticle = async (id, title) => {
    showConfirm({
      title: "Delete Article?",
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: "Yes, delete it",
      onConfirm: async () => {
        try {
          await deleteArticleByAdmin(id);
          showAlert({
            type: "success",
            title: "Deleted!",
            message: "Article has been deleted successfully"
          });
          setTimeout(() => window.location.reload(), 1500);
        } catch (error) {
          showAlert({
            type: "error",
            title: "Delete Failed",
            message: error.response?.data?.message || "Failed to delete article"
          });
        }
      }
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!articles || articles.length === 0) {
    return (
      <EmptyState
        icon={FaFileAlt}
        title="No Articles Yet"
        description="No articles have been submitted to the system"
      />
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

                      {/* Status */}
                      <td className="px-6 py-4">
                        <StatusBadge status={article.status} />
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
                          },
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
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

      {/* Alert Modal */}
      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        confirmButtonColor={confirmState.confirmButtonColor}
      />
    </>
  );
}
