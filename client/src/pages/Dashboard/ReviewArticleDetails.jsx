import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  getAssignedArticleDetails,
  submitReview,
  editReview,
  respondToReviewInvitation,
} from "../../api/article.api";
import ReviewArticleHeader from "../../components/Dashboard/Reviews/ReviewArticleHeader";
import ReviewArticleInfo from "../../components/Dashboard/Reviews/ReviewArticleInfo";
import ReviewFormModal from "../../components/Dashboard/Reviews/ReviewFormModal";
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
  const [pendingReviewNavigation, setPendingReviewNavigation] = useState(false);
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
        message: getApiErrorMessage(error, "Failed to fetch article details"),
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

      setPendingReviewNavigation(true);

      // Refresh article details
      await fetchArticleDetails();
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: getApiErrorMessage(error, "Failed to submit review"),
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
          ? "bg-navy hover:bg-navy-hover"
          : "bg-burgundy hover:bg-burgundy-hover",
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
            message: getApiErrorMessage(
              error,
              `Failed to ${actionText} invitation`,
            ),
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
      <div className="p-5 sm:p-6">
        <ReviewArticleHeader
          article={article}
          respondingToInvitation={respondingToInvitation}
          onInvitationResponse={handleInvitationResponse}
          onOpenReviewModal={handleOpenReviewModal}
          onBack={() => navigate("/dashboard/review-articles")}
        />
        <ReviewArticleInfo
          article={article}
          onOpenReviewModal={handleOpenReviewModal}
        />
      </div>

      <ReviewFormModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        isEditMode={isEditMode}
        reviewData={reviewData}
        onInputChange={handleInputChange}
        onSubmit={handleSubmitReview}
        submitting={submitting}
      />

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={() => {
          closeAlert();
          if (pendingReviewNavigation) {
            setPendingReviewNavigation(false);
            navigate("/dashboard/review-articles");
          }
        }}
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
