import React, { useState, useEffect } from "react";
import {
  FaTimes,
  FaSpinner,
  FaNewspaper,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { getAllIssues } from "../../../api/admin.api";

export default function PublishArticleModal({ article, onClose, onConfirm }) {
  const [issues, setIssues] = useState([]);
  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      try {
        const response = await getAllIssues();
        const issuesData = response.data?.data || [];
        setIssues(issuesData);
        if (issuesData.length > 0) {
          setSelectedIssueId(issuesData[0]._id);
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Failed to Load Issues",
          text: error.response?.data?.message || "Could not fetch issues",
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

    fetchIssues();
  }, []);

  const handlePublish = async () => {
    if (!selectedIssueId) {
      Swal.fire({
        icon: "warning",
        title: "Select Issue",
        text: "Please select an issue to publish the article",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      return;
    }

    setPublishing(true);
    await onConfirm(selectedIssueId);
    setPublishing(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        {/* Modal Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FaNewspaper className="w-5 h-5 text-green-600" />
            Publish Article to Issue
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Article Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-1">
              {article?.title}
            </h3>
            <p className="text-sm text-gray-600">
              {article?.authors?.[0]?.name || "Unknown Author"}
            </p>
          </div>

          {/* Issue Selection */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <FaSpinner className="w-6 h-6 text-green-600 animate-spin" />
              <span className="ml-2 text-gray-600">Loading issues...</span>
            </div>
          ) : issues.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
              <p className="text-yellow-800">
                No issues available. Please create an issue first.
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Issue *
              </label>
              <select
                value={selectedIssueId}
                onChange={(e) => setSelectedIssueId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
              >
                <option value="">-- Select an issue --</option>
                {issues.map((issue) => (
                  <option key={issue._id} value={issue._id}>
                    Volume {issue.volume}, Issue {issue.number} ({issue.year})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Warning */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-sm text-orange-800">
              <strong>Note:</strong> Once published, the article will appear in the selected issue and cannot be unpublished.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handlePublish}
            disabled={publishing || loading || issues.length === 0}
            className={`px-4 py-2 rounded-lg transition font-medium flex items-center gap-2 ${
              publishing || loading || issues.length === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            {publishing ? (
              <>
                <FaSpinner className="w-4 h-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish Article"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
