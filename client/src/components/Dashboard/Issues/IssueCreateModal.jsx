import { FaSpinner } from "react-icons/fa";
import BaseModal from "../../../components/Shared/BaseModal";

export default function IssueCreateModal({
  isOpen,
  onClose,
  formData,
  onInputChange,
  onSubmit,
  submitting,
}) {
  return (
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title="Create New Issue"
        size="md"
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Volume <span className="text-burgundy">*</span>
            </label>
            <input
              type="number"
              name="volume"
              value={formData.volume}
              onChange={onInputChange}
              placeholder="e.g., 1"
              required
              min="1"
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Number <span className="text-burgundy">*</span>
            </label>
            <input
              type="number"
              name="number"
              value={formData.number}
              onChange={onInputChange}
              placeholder="e.g., 1"
              required
              min="1"
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Year <span className="text-burgundy">*</span>
            </label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={onInputChange}
              required
              min="2000"
              max={new Date().getFullYear() + 1}
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Title <span className="text-burgundy">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={onInputChange}
              placeholder="e.g., Special Issue on AI"
              required
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={onInputChange}
              placeholder="Describe the issue..."
              rows="3"
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-ink mb-2">
              Published Date
            </label>
            <input
              type="date"
              name="publishedDate"
              value={formData.publishedDate}
              onChange={onInputChange}
              className="w-full px-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-line rounded-md text-ink hover:bg-paper font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-navy hover:bg-navy-hover disabled:bg-hairline text-white rounded-md font-medium transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Issue"
              )}
            </button>
          </div>
        </form>
      </BaseModal>
  );
}
