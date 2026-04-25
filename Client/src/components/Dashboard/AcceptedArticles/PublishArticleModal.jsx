import React, { useState, useEffect } from "react";
import { FaSpinner, FaNewspaper } from "react-icons/fa";
import { getAllIssues } from "../../../api/admin.api";
import BaseModal from "../../Shared/BaseModal";
import AlertModal from "../../Shared/AlertModal";
import LoadingSpinner from "../../Shared/LoadingSpinner";
import { useAlert } from "../../../hooks/useModals";

export default function PublishArticleModal({ article, onClose, onConfirm }) {
  const [issues, setIssues] = useState([]);
  const [selectedIssueId, setSelectedIssueId] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();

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
        showAlert({
          type: "error",
          title: "Failed to Load Issues",
          message: error.response?.data?.message || "Could not fetch issues",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, []);

  const handlePublish = async () => {
    if (!selectedIssueId) {
      showAlert({
        type: "warning",
        title: "Select Issue",
        message: "Please select an issue to publish the article",
      });
      return;
    }

    setPublishing(true);
    await onConfirm(selectedIssueId);
    setPublishing(false);
  };

  return (
    <>
      <BaseModal
        isOpen
        onClose={onClose}
        title="Publish Article to Issue"
        icon={FaNewspaper}
        size="xl"
        footer={
          <div className="flex items-center justify-between gap-3">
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
        }
      >
        {/* Article Info */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-gray-900 mb-1">
            {article?.title}
          </h3>
          <p className="text-sm text-gray-600">
            {article?.authors?.[0]?.name || "Unknown Author"}
          </p>
        </div>

        {/* Issue Selection */}
        {loading ? (
          <LoadingSpinner fullHeight={false} />
        ) : issues.length === 0 ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <p className="text-yellow-800">
              No issues available. Please create an issue first.
            </p>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Issue <span className="text-red-500">*</span>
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
            <strong>Note:</strong> Once published, the article will appear in the
            selected issue and cannot be unpublished.
          </p>
        </div>
      </BaseModal>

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
