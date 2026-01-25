import React from "react";
import { FaTimes, FaUser, FaCalendar, FaTag, FaSpinner } from "react-icons/fa";

export default function AcceptedArticleDetailsModal({
  article,
  loading,
  onClose,
}) {
  if (!article) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Article Details
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Title */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {article.title}
                </h3>
                <p className="text-gray-600">
                  {article.abstract}
                </p>
              </div>

              {/* Authors */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FaUser className="w-4 h-4" />
                  Authors
                </h4>
                <div className="space-y-2">
                  {article.authors && article.authors.length > 0 ? (
                    article.authors.map((author, index) => (
                      <div
                        key={index}
                        className="bg-blue-50 border border-blue-200 rounded-lg p-3"
                      >
                        <p className="font-medium text-gray-900">
                          {author.name}
                        </p>
                        {author.email && (
                          <p className="text-sm text-gray-600">{author.email}</p>
                        )}
                        {author.affiliation && (
                          <p className="text-sm text-gray-600">
                            {author.affiliation}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">No authors listed</p>
                  )}
                </div>
              </div>

              {/* Keywords */}
              {article.keywords && article.keywords.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FaTag className="w-4 h-4" />
                    Keywords
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {article.keywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FaCalendar className="w-4 h-4" />
                    Version
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    v{article.version || 1}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FaCalendar className="w-4 h-4" />
                    Accepted Date
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    {article.acceptedDate
                      ? new Date(article.acceptedDate).toLocaleDateString()
                      : new Date(article.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Reviewers */}
              {article.reviewers && article.reviewers.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Assigned Reviewers
                  </h4>
                  <div className="space-y-2">
                    {article.reviewers.map((reviewer) => (
                      <div
                        key={reviewer._id}
                        className="bg-purple-50 border border-purple-200 rounded-lg p-3"
                      >
                        <p className="font-medium text-gray-900">
                          {reviewer.name}
                        </p>
                        <p className="text-sm text-gray-600">{reviewer.email}</p>
                        {reviewer.expertise && reviewer.expertise.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {reviewer.expertise.map((exp, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-700"
                              >
                                {exp}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
