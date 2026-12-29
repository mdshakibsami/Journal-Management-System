import { unwrapApiData, getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { FaSearch, FaSpinner, FaStar, FaTimes } from "react-icons/fa";
import {
  assignReviewers,
  getArticleDetails,
  getRecommendedReviewers,
} from "../../../api/article.api";

const normalizeId = (value) => (value ? value.toString() : "");

const defaultDeadline = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 16);
};

const getMinDateTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + 1);
  return now.toISOString().slice(0, 16);
};

export default function AssignReviewersModal({
  articleId,
  articleTitle,
  onClose,
  onUpdated,
  showAlert,
}) {
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [invitationDeadline, setInvitationDeadline] = useState(() =>
    defaultDeadline(7),
  );
  const [reviewDeadline, setReviewDeadline] = useState(() =>
    defaultDeadline(17),
  );
  const [allReviewers, setAllReviewers] = useState([]);
  const [reviewersLoading, setReviewersLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviewers = useCallback(
    async (query) => {
      setReviewersLoading(true);
      try {
        const res = await getRecommendedReviewers(articleId, query);
        setAllReviewers(unwrapApiData(res, []));
      } catch (error) {
        showAlert({
          type: "error",
          title: "Failed to load reviewers",
          message:
            getApiErrorMessage(error, "Could not fetch recommended reviewers"),
        });
        setAllReviewers([]);
      } finally {
        setReviewersLoading(false);
      }
    },
    [articleId, showAlert],
  );

  useEffect(() => {
    loadReviewers("");
  }, [loadReviewers]);

  const handleToggleReviewer = (reviewerId) => {
    const idStr = normalizeId(reviewerId);
    if (!idStr) return;
    setSelectedReviewers((prev) =>
      prev.includes(idStr)
        ? prev.filter((item) => item !== idStr)
        : [...prev, idStr],
    );
  };

  const handleAssignReviewers = async () => {
    if (selectedReviewers.length === 0 || submitting) return;
    if (!invitationDeadline || !reviewDeadline) {
      showAlert({
        type: "warning",
        title: "Missing Deadlines",
        message: "Please set both invitation and review deadlines",
      });
      return;
    }

    const invitationDate = new Date(invitationDeadline);
    const reviewDate = new Date(reviewDeadline);

    if (invitationDate < new Date()) {
      showAlert({
        type: "error",
        title: "Invalid Invitation Deadline",
        message: "Invitation deadline cannot be in the past.",
      });
      return;
    }

    if (reviewDate <= invitationDate) {
      showAlert({
        type: "error",
        title: "Invalid Review Deadline",
        message: "Review deadline must be after the invitation deadline.",
      });
      return;
    }

    try {
      setSubmitting(true);
      const reviewersData = selectedReviewers.map((reviewerId) => ({
        reviewerId,
        invitationDeadline: invitationDate.toISOString(),
        reviewDeadline: reviewDate.toISOString(),
      }));

      await assignReviewers(articleId, reviewersData);
      showAlert({
        type: "success",
        title: "Reviewers Assigned!",
        message: `${selectedReviewers.length} reviewer(s) assigned successfully`,
      });

      const response = await getArticleDetails(articleId);
      onUpdated(unwrapApiData(response));
      onClose();
    } catch (error) {
      showAlert({
        type: "error",
        title: "Assignment Failed",
        message: getApiErrorMessage(error, "Failed to assign reviewers"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-navy/40 flex items-center justify-center z-50 p-4">
      <div className="border border-hairline bg-white rounded-lg shadow-none w-full max-w-4xl h-[90vh] flex flex-col">
        <div className="bg-paper px-6 py-4 border-b border-hairline flex items-center justify-between shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-navy truncate">
              Assign Reviewers
            </h2>
            <p className="text-sm text-muted mt-1 truncate">
              {articleTitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted/70 hover:text-navy transition ml-4 shrink-0"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col flex-1 min-h-0">
          <div className="bg-white px-6 py-4 border-b border-hairline shrink-0">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted/70 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reviewers by name, username, or email"
                  className="w-full pl-9 pr-3 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition"
                />
              </div>
              <button
                onClick={() => loadReviewers(searchQuery.trim())}
                className="px-4 py-2 bg-navy text-white rounded-lg hover:bg-navy-hover transition shrink-0 font-medium"
              >
                Search
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            {reviewersLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-center">
                  <FaSpinner className="w-6 h-6 animate-spin text-navy mx-auto mb-2" />
                  <p className="text-sm text-muted">Loading reviewers...</p>
                </div>
              </div>
            ) : allReviewers.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <p className="text-sm text-muted">
                  No reviewers found. Try a different search.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {allReviewers.map((reviewer) => {
                  const reviewerId = normalizeId(reviewer._id || reviewer.id);
                  if (!reviewerId) return null;
                  const isSelected = selectedReviewers.includes(reviewerId);
                  return (
                    <div
                      key={reviewerId}
                      className={`border rounded-lg p-4 cursor-pointer transition ${
                        isSelected
                          ? "border-burgundy bg-navy-soft"
                          : "border-hairline hover:border-navy/40 hover:bg-paper"
                      }`}
                      onClick={() => handleToggleReviewer(reviewerId)}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleReviewer(reviewerId)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-5 h-5 mt-1 text-navy border-line rounded focus:ring-navy/20 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-medium text-navy truncate">
                              {reviewer.name ||
                                reviewer.username ||
                                "Unknown"}
                            </h4>
                            {reviewer.recommended && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-success-soft text-success shrink-0">
                                <FaStar className="w-3 h-3" /> Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted mt-1 truncate">
                            {reviewer.expertise?.length
                              ? reviewer.expertise.join(", ")
                              : "No expertise listed"}
                          </p>
                          <p className="text-xs text-muted mt-1 truncate">
                            {reviewer.email}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-paper px-6 py-4 border-t border-hairline shrink-0">
            <h3 className="text-sm font-semibold text-navy mb-3">
              Set Review Deadlines
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Invitation Deadline *
                </label>
                <input
                  type="datetime-local"
                  min={getMinDateTime()}
                  value={invitationDeadline}
                  onChange={(e) => setInvitationDeadline(e.target.value)}
                  className="w-full px-3 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition text-sm"
                />
                <p className="text-xs text-muted mt-1">
                  Reviewers must accept by this date
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Review Deadline *
                </label>
                <input
                  type="datetime-local"
                  min={getMinDateTime()}
                  value={reviewDeadline}
                  onChange={(e) => setReviewDeadline(e.target.value)}
                  className="w-full px-3 py-2 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent outline-none transition text-sm"
                />
                <p className="text-xs text-muted mt-1">
                  Reviews must be completed by this date
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white px-6 py-4 border-t border-hairline flex items-center justify-between gap-3 shrink-0 flex-wrap">
            <p className="text-sm text-muted">
              {selectedReviewers.length} reviewer(s) selected
            </p>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-ink bg-white border border-line rounded-lg hover:bg-paper transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignReviewers}
                disabled={selectedReviewers.length === 0 || submitting}
                className={`px-4 py-2 rounded-lg transition font-medium ${
                  selectedReviewers.length === 0 || submitting
                    ? "bg-line text-muted cursor-not-allowed"
                    : "bg-navy text-white hover:bg-navy-hover"
                }`}
              >
                {submitting ? "Assigning..." : "Assign Reviewers"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
