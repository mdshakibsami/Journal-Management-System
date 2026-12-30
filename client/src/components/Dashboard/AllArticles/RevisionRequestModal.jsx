import { unwrapApiData, getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useState } from "react";
import { FaSpinner } from "react-icons/fa";
import BaseModal from "../../Shared/BaseModal";
import { getArticleDetails, requestRevision } from "../../../api/article.api";

export default function RevisionRequestModal({
  articleId,
  onClose,
  onUpdated,
  showAlert,
}) {
  const [revisionType, setRevisionType] = useState("");
  const [revisionComments, setRevisionComments] = useState("");
  const [requesting, setRequesting] = useState(false);

  const handleSubmit = async () => {
    if (requesting) return;

    if (!revisionType) {
      showAlert({
        type: "warning",
        title: "Revision Type Required",
        message: "Please select either Minor or Major revision.",
      });
      return;
    }

    if (!revisionComments.trim()) {
      showAlert({
        type: "warning",
        title: "Comments Required",
        message: "Please provide comments explaining the required revisions.",
      });
      return;
    }

    try {
      setRequesting(true);
      await requestRevision(
        articleId,
        revisionComments.trim(),
        revisionType,
      );
      const response = await getArticleDetails(articleId);
      onUpdated(unwrapApiData(response));
      onClose();
      showAlert({
        type: "success",
        title: "Revision Requested",
        message: `The author has been asked to make ${
          revisionType === "minor_revision" ? "minor" : "major"
        } revisions.`,
      });
    } catch (error) {
      showAlert({
        type: "error",
        title: "Failed to request revision",
        message: getApiErrorMessage(error, "Could not request a revision"),
      });
    } finally {
      setRequesting(false);
    }
  };

  return (
    <BaseModal
      isOpen
      onClose={onClose}
      title="Request Revision"
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-ink bg-white border border-line rounded-md hover:bg-paper transition font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={requesting}
            className={`px-4 py-2 rounded-md transition font-medium flex items-center gap-2 ${
              requesting
                ? "bg-line text-muted cursor-not-allowed"
                : "bg-burgundy text-white hover:bg-burgundy-hover"
            }`}
          >
            {requesting ? (
              <>
                <FaSpinner className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Send Revision Request"
            )}
          </button>
        </div>
      }
    >
      <p className="text-sm text-muted -mt-2 mb-4">
        Ask the author to revise their manuscript
      </p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-navy mb-3">
            Revision Type <span className="text-burgundy">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label
              className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
                revisionType === "minor_revision"
                  ? "border-warning bg-warning-soft"
                  : "border-hairline hover:border-warning-line hover:bg-warning-soft"
              }`}
            >
              <input
                type="radio"
                name="revisionType"
                value="minor_revision"
                checked={revisionType === "minor_revision"}
                onChange={(e) => setRevisionType(e.target.value)}
                className="mt-1 w-4 h-4 text-warning focus:ring-warning/20"
              />
              <div>
                <span className="font-medium text-navy block">
                  Minor Revision
                </span>
                <span className="text-xs text-muted">
                  Small changes, formatting, clarifications
                </span>
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
                revisionType === "major_revision"
                  ? "border-burgundy bg-burgundy-soft"
                  : "border-hairline hover:border-burgundy-line hover:bg-burgundy-soft"
              }`}
            >
              <input
                type="radio"
                name="revisionType"
                value="major_revision"
                checked={revisionType === "major_revision"}
                onChange={(e) => setRevisionType(e.target.value)}
                className="mt-1 w-4 h-4 text-burgundy focus:ring-burgundy/20"
              />
              <div>
                <span className="font-medium text-navy block">
                  Major Revision
                </span>
                <span className="text-xs text-muted">
                  Significant rewrite, new analysis needed
                </span>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-navy mb-2">
            Comments to Author <span className="text-burgundy">*</span>
          </label>
          <textarea
            value={revisionComments}
            onChange={(e) => setRevisionComments(e.target.value)}
            placeholder="Explain the required revisions in detail. Be specific about what needs to be changed or improved..."
            rows={5}
            className="w-full px-4 py-3 border border-line rounded-md focus:ring-2 focus:ring-burgundy/20 focus:border-transparent outline-none transition resize-none text-sm"
          />
          <p className="text-xs text-muted mt-1">
            This message will be visible to the author
          </p>
        </div>
      </div>
    </BaseModal>
  );
}
