import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFileAlt,
  FaEye,
  FaDownload,
  FaNewspaper,
  FaCalendar,
  FaUser,
  FaBook,
} from "react-icons/fa";
import { getPublishedArticles } from "../../api/article.api";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import EmptyState from "../../components/Shared/EmptyState";
import { useAlert } from "../../hooks/useModals";

export default function Publications() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groupedByIssue, setGroupedByIssue] = useState({});
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    const fetchPublishedArticles = async () => {
      setLoading(true);
      try {
        const response = await getPublishedArticles();
        const articlesData = response.data?.data || [];
        setArticles(articlesData);

        // Group articles by issue
        const grouped = articlesData.reduce((acc, article) => {
          if (article.issue) {
            const issueKey = `${article.issue.volume}-${article.issue.number}-${article.issue.year}`;
            if (!acc[issueKey]) {
              acc[issueKey] = {
                issue: article.issue,
                articles: [],
              };
            }
            acc[issueKey].articles.push(article);
          }
          return acc;
        }, {});

        setGroupedByIssue(grouped);
      } catch (error) {
        console.error("Error fetching publications:", error);
        showAlert({
          type: "error",
          title: "Failed to Load Publications",
          message:
            error.response?.data?.message ||
            "Could not fetch published articles",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPublishedArticles();
  }, []);

  const handleDownload = (filename) => {
    const fileUrl = `${import.meta.env.VITE_API_URL}/uploads/article/${filename}`;
    window.open(fileUrl, "_blank");
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (articles.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <FaNewspaper className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Published Articles
          </h3>
          <p className="text-gray-500">
            No articles have been published yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">Publications</h1>
        <p className="text-gray-600 mt-2">
          Browse all published articles organized by journal issues
        </p>
        <div className="mt-2 text-sm text-gray-600">
          Total Published: <span className="font-semibold">{articles.length}</span>
        </div>
      </div>

      {/* Grouped by Issues */}
      <div className="space-y-6">
        {Object.keys(groupedByIssue)
          .sort()
          .reverse()
          .map((issueKey) => {
            const { issue, articles: issueArticles } = groupedByIssue[issueKey];
            return (
              <div
                key={issueKey}
                className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
              >
                {/* Issue Header */}
                <div className="bg-linear-to-r from-green-600 to-green-700 px-6 py-4">
                  <div className="flex items-center gap-3 text-white">
                    <FaBook className="w-6 h-6" />
                    <div>
                      <h2 className="text-xl font-bold">
                        Volume {issue.volume}, Issue {issue.number}
                      </h2>
                      <p className="text-green-100 text-sm">
                        Year {issue.year} • {issueArticles.length} Article
                        {issueArticles.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Articles List */}
                <div className="divide-y divide-gray-200">
                  {issueArticles.map((article, index) => (
                    <div
                      key={article._id}
                      className="p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          {/* Article Number */}
                          <div className="flex items-start gap-4">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-700 font-semibold text-sm">
                              {index + 1}
                            </span>
                            <div className="flex-1">
                              {/* Title */}
                              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                {article.title}
                              </h3>

                              {/* Authors */}
                              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                <FaUser className="w-4 h-4" />
                                <span>
                                  {article.authors && article.authors.length > 0
                                    ? article.authors
                                        .map((author) => author.name)
                                        .join(", ")
                                    : "Unknown Authors"}
                                </span>
                              </div>

                              {/* Abstract */}
                              <p className="text-gray-600 text-sm leading-relaxed mb-3">
                                {article.abstract?.substring(0, 200)}
                                {article.abstract?.length > 200 && "..."}
                              </p>

                              {/* Keywords */}
                              {article.keywords && article.keywords.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {article.keywords.map((keyword, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                                    >
                                      {keyword}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Metadata */}
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <div className="flex items-center gap-1">
                                  <FaCalendar className="w-3 h-3" />
                                  <span>
                                    Published:{" "}
                                    {article.publishedDate
                                      ? new Date(
                                          article.publishedDate
                                        ).toLocaleDateString()
                                      : "N/A"}
                                  </span>
                                </div>
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                  v{article.version || 1}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2">
                          {article.manuscriptFile && (
                            <button
                              onClick={() =>
                                handleDownload(article.manuscriptFile)
                              }
                              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                            >
                              <FaDownload className="w-4 h-4" />
                              Manuscript
                            </button>
                          )}
                          {article.proofCopyFile && (
                            <button
                              onClick={() =>
                                handleDownload(article.proofCopyFile)
                              }
                              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                            >
                              <FaDownload className="w-4 h-4" />
                              Proof Copy
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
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
