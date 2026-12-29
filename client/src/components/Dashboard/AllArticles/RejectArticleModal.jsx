import { unwrapApiData, getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useState } from "react";
import { FaBan, FaSpinner, FaTimes } from "react-icons/fa";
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
    <div className="fixed inset-0 bg-navy/40 flex items-center justify-center z-50 p-4">
      <div className="border border-hairline bg-white rounded-lg shadow-none w-full max-w-lg">
        <div className="bg-burgundy-soft px-6 py-4 border-b border-burgundy-line flex items-center justify-between rounded-t-lg">
          <div>
            <h2 className="text-xl font-semibold text-burgundy">
              Reject Article
            </h2>
            <p className="text-sm text-burgundy mt-1">
              This action will notify the author via email
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-burgundy-line hover:text-burgundy transition"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-navy mb-2">
              Rejection Message <span className="text-burgundy">*</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Explain the reason for rejection. This message will be sent to the author via email..."
              rows={5}
              className="w-full px-4 py-3 border border-line rounded-lg focus:ring-2 focus:ring-burgundy/20 focus:border-transparent outline-none transition resize-none text-sm"
            />
            <p className="text-xs text-muted mt-1">
              Provide constructive feedback to help the author understand the
              decision
            </p>
          </div>
        </div>

        <div className="bg-paper px-6 py-4 border-t border-hairline flex items-center justify-end gap-3 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 text-ink bg-white border border-line rounded-lg hover:bg-paper transition font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={rejecting}
            className={`px-4 py-2 rounded-lg transition font-medium flex items-center gap-2 ${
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
      </div>
    </div>
  );
}
