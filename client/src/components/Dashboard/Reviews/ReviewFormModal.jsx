import { FaSpinner } from "react-icons/fa";
import BaseModal from "../../Shared/BaseModal";

export default function ReviewFormModal({
  isOpen,
  onClose,
  isEditMode,
  reviewData,
  onInputChange,
  onSubmit,
  submitting,
}) {
  return (
    <>
      {/* Review Modal */}
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title={isEditMode ? "Edit Review" : "Submit Review"}
        size="xl"
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Recommendation <span className="text-burgundy">*</span>
            </label>
            <select
              name="recommendation"
              value={reviewData.recommendation}
              onChange={onInputChange}
              required
              className="w-full px-4 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            >
              <option value="">Select recommendation...</option>
              <option value="accept">Accept</option>
              <option value="minor_revision">Minor Revision</option>
              <option value="major_revision">Major Revision</option>
              <option value="reject">Reject</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Comments to Editor (Private)
            </label>
            <textarea
              name="commentsToEditor"
              value={reviewData.commentsToEditor}
              onChange={onInputChange}
              placeholder="Private notes for the editor..."
              rows="4"
              className="w-full px-4 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Comments to Author
            </label>
            <textarea
              name="commentsToAuthor"
              value={reviewData.commentsToAuthor}
              onChange={onInputChange}
              placeholder="Feedback for the author..."
              rows="4"
              className="w-full px-4 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Review File (Optional)
            </label>
            <input
              type="text"
              name="reviewFile"
              value={reviewData.reviewFile}
              onChange={onInputChange}
              placeholder="URL or path to review document..."
              className="w-full px-4 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-line rounded-lg text-ink hover:bg-paper font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 px-4 py-2 ${
                isEditMode
                  ? "bg-burgundy hover:bg-burgundy-hover disabled:bg-hairline"
                  : "bg-navy hover:bg-navy-hover disabled:bg-hairline"
              } text-white rounded-lg font-medium transition flex items-center justify-center gap-2`}
            >
              {submitting ? (
                <>
                  <FaSpinner className="animate-spin" />
                  {isEditMode ? "Updating..." : "Submitting..."}
                </>
              ) : isEditMode ? (
                "Update Review"
              ) : (
                "Submit Review"
              )}
            </button>
          </div>
        </form>
      </BaseModal>
    </>
  );
}
