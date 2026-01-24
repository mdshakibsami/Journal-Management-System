import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllArticles, deleteArticleByAdmin } from "../../../api/article.api";
import { FaFileAlt, FaSpinner, FaEye, FaTrash, FaSearch } from "react-icons/fa";
import Swal from "sweetalert2";

export default function AllArticlesList({ refresh }) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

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
    navigate(`/dashboard/all-articles/${id}`);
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
        await deleteArticleByAdmin(id);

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
          No articles have been submitted to the system
        </p>
      </div>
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
    </>
  );
}
