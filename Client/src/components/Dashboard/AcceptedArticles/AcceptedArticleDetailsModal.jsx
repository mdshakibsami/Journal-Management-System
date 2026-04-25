import React from "react";
import { FaUser, FaCalendar, FaTag } from "react-icons/fa";
import BaseModal from "../../Shared/BaseModal";
import LoadingSpinner from "../../Shared/LoadingSpinner";

export default function AcceptedArticleDetailsModal({
  article,
  loading,
  onClose,
}) {
  if (!article) return null;

  return (
    <BaseModal
      isOpen
      onClose={onClose}
      title="Article Details"
      size="xxl"
      bodyClassName="max-h-[70vh]"
      footer={
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Close
          </button>
        </div>
      }
    >
      {loading ? (
        <LoadingSpinner />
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
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3"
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
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3"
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
                                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700"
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
    </BaseModal>
  );
}
