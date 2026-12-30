import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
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

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAllArticles();
      const articlesData =
        response.data?.data?.articles || response.data?.articles || [];
      setArticles(articlesData);
    } catch (error) {
      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setArticles([]);
      } else {
        showAlert({
          type: "error",
          title: "Error",
          message: getApiErrorMessage(error, "Failed to fetch articles"),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles, refresh]);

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
          setArticles((prev) => prev.filter((article) => article._id !== id));
          showAlert({
            type: "success",
            title: "Deleted!",
            message: "Article has been deleted successfully",
          });
        } catch (error) {
          showAlert({
            type: "error",
            title: "Delete Failed",
            message: getApiErrorMessage(error, "Failed to delete article")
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
        <div className="bg-white rounded-lg border border-hairline p-4">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70 w-5 h-5" />
            <input
              type="text"
              placeholder="Search articles by title, author, or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition"
            />
          </div>
        </div>

        {/* Articles Table */}
        <div className="bg-white rounded-lg border border-hairline overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table Header */}
              <thead className="bg-paper border-b border-hairline">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Title
                  </th>

                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Version
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Date
                  </th>
                  <th className="px-6 py-3 text-center text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                    Actions
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-hairline">
                {filteredArticles.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center">
                      <FaFileAlt className="w-12 h-12 text-muted/40 mx-auto mb-2" />
                      <p className="text-muted">
                        No articles found matching your search
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredArticles.map((article) => (
                    <tr
                      key={article._id}
                      className="hover:bg-paper transition"
                    >
                      {/* Title */}
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm font-medium text-navy truncate">
                            {article.title}
                          </p>
                          <p className="text-xs text-muted truncate">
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
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-paper text-ink text-sm font-semibold rounded-full">
                          {article.version}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm text-muted">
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
                            className="p-2 text-muted/70 hover:text-burgundy hover:bg-navy-soft rounded-md transition"
                          >
                            <FaEye className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() =>
                              handleDeleteArticle(article._id, article.title)
                            }
                            title="Delete article"
                            className="p-2 text-muted/70 hover:text-burgundy hover:bg-burgundy-soft rounded-md transition"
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
