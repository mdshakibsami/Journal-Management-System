import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  FaFileAlt,
  FaSpinner,
  FaArrowLeft,
  FaDownload,
  FaUser,
  FaPlusCircle,
  FaEdit,
  FaTimes,
  FaCheckCircle,
  FaClock,
  FaCalendar,
} from "react-icons/fa";
import {
  getAssignedArticleDetails,
  submitReview,
  editReview,
  respondToReviewInvitation,
  getFileUrl,
} from "../../api/article.api";
import { ENV } from "../../utils/env";
import StatusBadge from "../../components/Shared/StatusBadge";
import BaseModal from "../../components/Shared/BaseModal";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert, useConfirm } from "../../hooks/useModals";

export default function ReviewArticleDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [respondingToInvitation, setRespondingToInvitation] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const [reviewData, setReviewData] = useState({
    commentsToEditor: "",
    commentsToAuthor: "",
    recommendation: "",
    reviewFile: "",
  });

  useEffect(() => {
    // If no id provided, redirect to review articles list
    if (!id) {
      navigate("/dashboard/review-articles");
      return;
    }

    fetchArticleDetails();
    // Check if addReview query param is present
    if (searchParams.get("addReview") === "true") {
      setShowReviewModal(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, searchParams]);

  const fetchArticleDetails = async () => {
    try {
      setLoading(true);
      const response = await getAssignedArticleDetails(id);
      const articleData = response.data?.data || null;
      setArticle(articleData);

      // If there's an existing review, populate the form data
      if (articleData?.myReview) {
        setReviewData({
          commentsToEditor: articleData.myReview.commentsToEditor || "",
          commentsToAuthor: articleData.myReview.commentsToAuthor || "",
          recommendation: articleData.myReview.recommendation || "",
          reviewFile: articleData.myReview.reviewFile || "",
        });
      }
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch article details",
      });
      navigate("/dashboard/review-articles");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReviewData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewData.recommendation) {
      showAlert({
        type: "warning",
        title: "Validation Error",
        message: "Please select a recommendation",
      });
      return;
    }

    try {
      setSubmitting(true);

      // Use edit API if editing existing review, otherwise submit new review
      if (isEditMode && article?.myReview) {
        await editReview(id, reviewData);
      } else {
        await submitReview(id, reviewData);
      }

      showAlert({
        type: "success",
        title: "Success",
        message: isEditMode
          ? "Review updated successfully!"
          : "Review submitted successfully!",
      });

      setShowReviewModal(false);
      setIsEditMode(false);
      setReviewData({
        commentsToEditor: "",
        commentsToAuthor: "",
        recommendation: "",
        reviewFile: "",
      });

      // Refresh article details
      await fetchArticleDetails();
      navigate("/dashboard/review-articles");
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to submit review",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInvitationResponse = async (response) => {
    const actionText = response === "accepted" ? "accept" : "reject";

    showConfirm({
      title: `${actionText === "accept" ? "Accept" : "Reject"} Invitation?`,
      message: `Are you sure you want to ${actionText} this review invitation?`,
      confirmText: `Yes, ${actionText}`,
      confirmButtonColor:
        response === "accepted"
          ? "bg-green-600 hover:bg-green-700"
          : "bg-red-600 hover:bg-red-700",
      onConfirm: async () => {
        try {
          setRespondingToInvitation(true);
          await respondToReviewInvitation(id, response);
          showAlert({
            type: "success",
            title: "Success",
            message: `Invitation ${response} successfully!`,
          });
          await fetchArticleDetails();
        } catch (error) {
          showAlert({
            type: "error",
            title: "Error",
            message:
              error.response?.data?.message ||
              error.message ||
              `Failed to ${actionText} invitation`,
          });
        } finally {
          setRespondingToInvitation(false);
        }
      },
    });
  };

  const handleOpenReviewModal = (editMode = false) => {
    setIsEditMode(editMode);
    if (editMode && article?.myReview) {
      // Populate with existing review data
      setReviewData({
        commentsToEditor: article.myReview.commentsToEditor || "",
        commentsToAuthor: article.myReview.commentsToAuthor || "",
        recommendation: article.myReview.recommendation || "",
        reviewFile: article.myReview.reviewFile || "",
      });
    } else {
      // Reset for new review
      setReviewData({
        commentsToEditor: "",
        commentsToAuthor: "",
        recommendation: "",
        reviewFile: "",
      });
    }
    setShowReviewModal(true);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!article) {
    return null;
  }

  return (
    <>
      <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/review-articles")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4 font-medium"
        >
          <FaArrowLeft />
          Back to Review Articles
        </button>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <FaFileAlt className="text-2xl text-blue-600" />
            <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">
              Article Details
            </h1>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {article.invitationResponse === null &&
            article.myReviewStatus === "pending" ? (
              // Show Accept/Reject buttons for pending invitations
              <>
                <button
                  onClick={() => handleInvitationResponse("rejected")}
                  disabled={respondingToInvitation}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  {respondingToInvitation ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaTimes />
                  )}
                  Reject Invitation
                </button>
                <button
                  onClick={() => handleInvitationResponse("accepted")}
                  disabled={respondingToInvitation}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  {respondingToInvitation ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaCheckCircle />
                  )}
                  Accept Invitation
                </button>
              </>
            ) : article.invitationResponse === "accepted" ? (
              // Show Edit/Add Review buttons only if invitation accepted
              article.myReview ? (
                <button
                  onClick={() => handleOpenReviewModal(true)}
                  className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  <FaEdit />
                  Edit Review
                </button>
              ) : (
                <button
                  onClick={() => handleOpenReviewModal(false)}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  <FaPlusCircle />
                  Add Review
                </button>
              )
            ) : null}
          </div>
        </div>
      </div>

      {/* Article Information */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900 mb-4">
            {article.title}
          </h2>
          <div className="flex flex-wrap gap-2 mb-4">
            <StatusBadge status={article.status} />
            {article.invitationResponse && (
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                  article.invitationResponse === "accepted"
                    ? "bg-green-100 text-green-800"
                    : article.invitationResponse === "rejected"
                      ? "bg-red-100 text-red-800"
                      : "bg-gray-100 text-gray-800"
                }`}
              >
                {article.invitationResponse === "accepted" ? (
                  <FaCheckCircle />
                ) : (
                  <FaTimes />
                )}
                Invitation{" "}
                {article.invitationResponse.charAt(0).toUpperCase() +
                  article.invitationResponse.slice(1)}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                article.myReviewStatus === "completed"
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {article.myReviewStatus === "completed" ? (
                <FaCheckCircle />
              ) : (
                <FaClock />
              )}
              Review{" "}
              {article.myReviewStatus === "completed" ? "Completed" : "Pending"}
            </span>
            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-xs font-semibold">
              Version {article.version}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 flex-wrap">
            <div className="flex items-center gap-2">
              <FaCalendar className="text-gray-400" />
              <span>
                Submitted: {new Date(article.createdAt).toLocaleDateString()}
              </span>
            </div>
            {article.assignedAt && (
              <div className="flex items-center gap-2">
                <FaClock className="text-gray-400" />
                <span>
                  Assigned: {new Date(article.assignedAt).toLocaleDateString()}
                </span>
              </div>
            )}
            {article.invitationDeadline && (
              <div className="flex items-center gap-2">
                <FaCalendar className="text-orange-400" />
                <span className="font-medium">
                  Invitation Deadline:{" "}
                  {new Date(article.invitationDeadline).toLocaleString()}
                </span>
              </div>
            )}
            {article.reviewDeadline &&
              article.invitationResponse === "accepted" && (
                <div className="flex items-center gap-2">
                  <FaCalendar className="text-red-400" />
                  <span className="font-medium">
                    Review Deadline:{" "}
                    {new Date(article.reviewDeadline).toLocaleString()}
                  </span>
                </div>
              )}
          </div>
        </div>

        {/* Abstract */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Abstract</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {article.abstract}
          </p>
        </div>

        {/* Keywords */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Keywords
            </h3>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Manuscript File */}
        {article.manuscriptFile && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Manuscript
            </h3>
            <a
              href={getFileUrl(article.manuscriptFile)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <FaDownload />
              Download Manuscript
            </a>
          </div>
        )}

        {/* My Review (if exists) */}
        {article.myReview && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FaCheckCircle className="text-green-600" />
                Your Review
              </h3>
              <button
                onClick={() => handleOpenReviewModal(true)}
                className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium text-sm"
              >
                <FaEdit />
                Edit
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Recommendation:
                </p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                    article.myReview.recommendation === "accept"
                      ? "bg-green-100 text-green-800"
                      : article.myReview.recommendation === "reject"
                        ? "bg-red-100 text-red-800"
                        : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {article.myReview.recommendation
                    ?.replace(/_/g, " ")
                    .toUpperCase() || "PENDING"}
                </span>
              </div>

              {article.myReview.commentsToAuthor && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">
                    Comments to Author:
                  </p>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {article.myReview.commentsToAuthor}
                  </p>
                </div>
              )}

              {article.myReview.commentsToEditor && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">
                    Comments to Editor (Private):
                  </p>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {article.myReview.commentsToEditor}
                  </p>
                </div>
              )}

              {article.myReview.reviewFile && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">
                    Review File:
                  </p>
                  <p className="text-gray-700">{article.myReview.reviewFile}</p>
                </div>
              )}

              <div className="text-xs text-gray-500 pt-2 border-t border-green-200">
                Submitted on{" "}
                {new Date(article.myReview.createdAt).toLocaleString()}
                {article.myReview.updatedAt !== article.myReview.createdAt && (
                  <span>
                    {" "}
                    • Last updated on{" "}
                    {new Date(article.myReview.updatedAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Authors */}
        {article.authors && article.authors.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Authors
            </h3>
            <div className="grid gap-3">
              {article.authors.map((author, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <FaUser className="text-gray-400 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-900">{author.name}</p>
                    {author.affiliation && (
                      <p className="text-sm text-gray-600">
                        {author.affiliation}
                      </p>
                    )}
                    {author.email && (
                      <p className="text-sm text-gray-600">{author.email}</p>
                    )}
                    {author.ORCID && (
                      <p className="text-sm text-gray-600">
                        ORCID: {author.ORCID}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review Modal */}
      <BaseModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title={isEditMode ? "Edit Review" : "Submit Review"}
        size="xl"
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Recommendation <span className="text-red-500">*</span>
            </label>
            <select
              name="recommendation"
              value={reviewData.recommendation}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Select recommendation...</option>
              <option value="accept">Accept</option>
              <option value="minor_revision">Minor Revision</option>
              <option value="major_revision">Major Revision</option>
              <option value="reject">Reject</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Comments to Editor (Private)
            </label>
            <textarea
              name="commentsToEditor"
              value={reviewData.commentsToEditor}
              onChange={handleInputChange}
              placeholder="Private notes for the editor..."
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Comments to Author
            </label>
            <textarea
              name="commentsToAuthor"
              value={reviewData.commentsToAuthor}
              onChange={handleInputChange}
              placeholder="Feedback for the author..."
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Review File (Optional)
            </label>
            <input
              type="text"
              name="reviewFile"
              value={reviewData.reviewFile}
              onChange={handleInputChange}
              placeholder="URL or path to review document..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 px-4 py-2 ${
                isEditMode
                  ? "bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400"
                  : "bg-green-600 hover:bg-green-700 disabled:bg-green-400"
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
      </div>

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        confirmButtonColor={confirmState.confirmButtonColor}
      />
    </>
  );
}
