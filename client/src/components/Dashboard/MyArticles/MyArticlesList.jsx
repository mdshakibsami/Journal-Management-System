import { unwrapApiData, getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  myArticles,
  myArticleDetails,
  deleteArticle,
} from "../../../api/article.api";
import { FaFileAlt, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import EditArticle from "./EditArticle";
import StatusBadge from "../../Shared/StatusBadge";
import LoadingSpinner from "../../Shared/LoadingSpinner";
import EmptyState from "../../Shared/EmptyState";
import AlertModal from "../../Shared/AlertModal";
import ConfirmModal from "../../Shared/ConfirmModal";
import { useAlert, useConfirm } from "../../../hooks/useModals";
import { ARTICLE_STATUS } from "../../../constants/articleStatus";

export default function MyArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const response = await myArticles();
      const articlesData = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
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

  const handleArticleDetails = (id) => {
    navigate(`/dashboard/articles/${id}`);
  };

  const handleEditArticle = async (id) => {
    try {
      const response = await myArticleDetails(id);
      setSelectedArticle(unwrapApiData(response));
      setEditModalOpen(true);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message:
          getApiErrorMessage(error, "Failed to fetch article details"),
      });
    }
  };

  const handleEditSuccess = () => {
    setEditModalOpen(false);
    setSelectedArticle(null);
    loadArticles();
  };

  const handleDeleteArticle = (id, title) => {
    showConfirm({
      title: "Delete Article?",
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: "Yes, delete it",
      onConfirm: async () => {
        try {
          await deleteArticle(id);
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
            message: getApiErrorMessage(error, "Failed to delete article"),
          });
        }
      },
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
        description="Submit your first article to get started"
      />
    );
  }

  return (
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
            {articles.map((article) => (
              <tr key={article._id} className="hover:bg-paper transition">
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
                  {new Date(article.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    {/* View Details */}
                    <button
                      onClick={() => {
                        handleArticleDetails(article._id);
                      }}
                      title="View details"
                      className="p-2 text-muted/70 hover:text-burgundy hover:bg-navy-soft rounded-md transition"
                    >
                      <FaEye className="w-4 h-4" />
                    </button>

                    {/* Edit (only if editable) */}
                    {(article.status === ARTICLE_STATUS.SUBMITTED ||
                      article.status === ARTICLE_STATUS.REVISION_REQUIRED) && (
                      <button
                        onClick={() => handleEditArticle(article._id)}
                        title="Edit article"
                        className="p-2 text-muted/70 hover:text-burgundy hover:bg-navy-soft rounded-md transition"
                      >
                        <FaEdit className="w-4 h-4" />
                      </button>
                    )}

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
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Article Modal */}
      <EditArticle
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedArticle(null);
        }}
        article={selectedArticle}
        onSuccess={handleEditSuccess}
      />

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
    </div>
  );
}
