import React, { useEffect, useState } from "react";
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

export default function MyArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  useEffect(() => {
    let isMounted = true;

    const fetchArticles = async () => {
      setLoading(true);
      try {
        const response = await myArticles();

        if (isMounted) {
          // Handle both array and nested data structure
          const articlesData = Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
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

  const handleArticleDetails = (id) => {
    navigate(`/dashboard/articles/${id}`);
  };

  const handleEditArticle = async (id) => {
    try {
      const response = await myArticleDetails(id);
      setSelectedArticle(response.data.data || response.data);
      setEditModalOpen(true);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch article details"
      });
    }
  };

  const handleEditSuccess = () => {
    setEditModalOpen(false);
    setSelectedArticle(null);
    // Refresh the articles list
    window.location.reload();
  };

  const handleDeleteArticle = async (id, title) => {
    showConfirm({
      title: "Delete Article?",
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: "Yes, delete it",
      onConfirm: async () => {
        try {
          await deleteArticle(id);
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
        description="Submit your first article to get started"
      />
    );
  }

  return (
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
            {articles.map((article) => (
              <tr key={article._id} className="hover:bg-gray-50 transition">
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
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <FaEye className="w-4 h-4" />
                    </button>

                    {/* Edit (only if editable) */}
                    {(article.status === "submitted" ||
                      article.status === "revision_required") && (
                      <button
                        onClick={() => handleEditArticle(article._id)}
                        title="Edit article"
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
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
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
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
