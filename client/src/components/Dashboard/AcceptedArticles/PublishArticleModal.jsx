import { getApiErrorMessage } from "../../../utils/apiResponse.js";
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
          message: getApiErrorMessage(error, "Could not fetch issues"),
        });
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [showAlert]);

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
              className="px-4 py-2 text-ink bg-white border border-line rounded-md hover:bg-paper transition font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handlePublish}
              disabled={publishing || loading || issues.length === 0}
              className={`px-4 py-2 rounded-md transition font-medium flex items-center gap-2 ${
                publishing || loading || issues.length === 0
                  ? "bg-line text-muted cursor-not-allowed"
                  : "bg-navy text-white hover:bg-navy-hover"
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
        <div className="bg-navy-soft border border-hairline rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-navy mb-1">
            {article?.title}
          </h3>
          <p className="text-sm text-muted">
            {article?.authors?.[0]?.name || "Unknown Author"}
          </p>
        </div>

        {/* Issue Selection */}
        {loading ? (
          <LoadingSpinner fullHeight={false} />
        ) : issues.length === 0 ? (
          <div className="bg-warning-soft border border-warning-line rounded-lg p-4 text-center">
            <p className="text-warning">
              No issues available. Please create an issue first.
            </p>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-ink mb-2">
              Select Issue <span className="text-burgundy">*</span>
            </label>
            <select
              value={selectedIssueId}
              onChange={(e) => setSelectedIssueId(e.target.value)}
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition"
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
        <div className="bg-burgundy-soft border border-burgundy-line rounded-lg p-4">
          <p className="text-sm text-burgundy">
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
