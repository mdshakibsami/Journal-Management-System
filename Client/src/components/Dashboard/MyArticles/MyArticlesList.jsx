import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  myArticles,
  myArticleDetails,
  deleteArticle,
} from "../../../api/article.api";
import { FaFileAlt, FaSpinner, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import EditArticle from "./EditArticle";

export default function MyArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);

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
    navigate(`/dashboard/articles/${id}`);
  };

  const handleEditArticle = async (id) => {
    try {
      const response = await myArticleDetails(id);
      setSelectedArticle(response.data.data || response.data);
      setEditModalOpen(true);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.response?.data?.message || "Failed to fetch article details",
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

  const handleEditSuccess = () => {
    setEditModalOpen(false);
    setSelectedArticle(null);
    // Refresh the articles list
    window.location.reload();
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
        await deleteArticle(id);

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
          Submit your first article to get started
        </p>
      </div>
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
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      article.status,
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
    </div>
  );
}
