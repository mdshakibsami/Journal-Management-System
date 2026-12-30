import { unwrapApiData, getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useState } from "react";
import { FaBan, FaSpinner } from "react-icons/fa";
import BaseModal from "../../Shared/BaseModal";
import { getArticleDetails, rejectArticle } from "../../../api/article.api";

export default function RejectArticleModal({
  articleId,
  onClose,
  onUpdated,
  showAlert,
}) {
  const [message, setMessage] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const handleSubmit = async () => {
    if (rejecting) return;

    if (!message.trim()) {
      showAlert({
        type: "warning",
        title: "Message Required",
        message: "Please provide a rejection message explaining the reason.",
      });
      return;
    }

    try {
      setRejecting(true);
      await rejectArticle(articleId, message.trim());
      const response = await getArticleDetails(articleId);
      onUpdated(unwrapApiData(response));
      onClose();
      showAlert({
        type: "success",
        title: "Article Rejected",
        message:
          "The article has been rejected and the author has been notified via email.",
      });
    } catch (error) {
      showAlert({
        type: "error",
        title: "Failed to reject",
        message: getApiErrorMessage(error, "Could not reject the article"),
      });
    } finally {
      setRejecting(false);
    }
  };

  return (
    <BaseModal
      isOpen
      onClose={onClose}
      title="Reject Article"
      size="lg"
      headerClassName="bg-burgundy-soft border-burgundy-line"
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
            disabled={rejecting}
            className={`px-4 py-2 rounded-md transition font-medium flex items-center gap-2 ${
              rejecting
                ? "bg-line text-muted cursor-not-allowed"
                : "bg-burgundy text-white hover:bg-burgundy-hover"
            }`}
          >
            {rejecting ? (
              <>
                <FaSpinner className="w-4 h-4 animate-spin" />
                Rejecting...
              </>
            ) : (
              <>
                <FaBan className="w-4 h-4" />
                Reject Article
              </>
            )}
          </button>
        </div>
      }
    >
      <p className="text-sm text-burgundy mb-4">
        This action will notify the author via email
      </p>
      <div>
        <label className="block text-sm font-semibold text-navy mb-2">
          Rejection Message <span className="text-burgundy">*</span>
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Explain the reason for rejection. This message will be sent to the author via email..."
          rows={5}
          className="w-full px-4 py-3 border border-line rounded-md focus:ring-2 focus:ring-burgundy/20 focus:border-transparent outline-none transition resize-none text-sm"
        />
        <p className="text-xs text-muted mt-1">
          Provide constructive feedback to help the author understand the
          decision
        </p>
      </div>
    </BaseModal>
  );
}
