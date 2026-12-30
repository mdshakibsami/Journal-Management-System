import { unwrapApiData, getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  acceptArticle,
  getArticleDetails,
  getFileUrl,
  removeReviewer,
} from "../../api/article.api";
import AlertModal from "../../components/Shared/AlertModal";
import ConfirmModal from "../../components/Shared/ConfirmModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert, useConfirm } from "../../hooks/useModals";
import ArticleDetailsHeader from "../../components/Dashboard/AllArticles/ArticleDetailsHeader";
import ArticleOverview from "../../components/Dashboard/AllArticles/ArticleOverview";
import ArticleHistory from "../../components/Dashboard/AllArticles/ArticleHistory";
import ReviewerList from "../../components/Dashboard/AllArticles/ReviewerList";
import AssignReviewersModal from "../../components/Dashboard/AllArticles/AssignReviewersModal";
import RevisionRequestModal from "../../components/Dashboard/AllArticles/RevisionRequestModal";
import RejectArticleModal from "../../components/Dashboard/AllArticles/RejectArticleModal";

const extractArticle = (response) => unwrapApiData(response);

export default function AllArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [showReviewerModal, setShowReviewerModal] = useState(false);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();
  const { confirmState, showConfirm, closeConfirm } = useConfirm();

  const fetchArticleDetails = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getArticleDetails(id);
      setArticle(extractArticle(response));
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message:
          getApiErrorMessage(error, "Failed to fetch article details"),
      });
      navigate("/dashboard/all-articles");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showAlert]);

  useEffect(() => {
    fetchArticleDetails();
  }, [fetchArticleDetails]);

  const handleRemoveReviewer = (reviewerId, reviewerName) => {
    showConfirm({
      title: "Remove Reviewer?",
      message: `Are you sure you want to remove ${reviewerName} from this article?`,
      confirmText: "Yes, remove",
      confirmButtonColor: "bg-burgundy hover:bg-burgundy-hover",
      onConfirm: async () => {
        try {
          await removeReviewer(id, reviewerId);
          showAlert({
            type: "success",
            title: "Removed!",
            message: `${reviewerName} has been removed from this article`,
          });
          const response = await getArticleDetails(id);
          setArticle(extractArticle(response));
        } catch (error) {
          showAlert({
            type: "error",
            title: "Remove Failed",
            message:
              getApiErrorMessage(error, "Failed to remove reviewer"),
          });
        }
      },
    });
  };

  const handleAcceptArticle = () => {
    if (accepting) return;
    showConfirm({
      title: "Accept this article?",
      message: "This will mark the article as accepted.",
      confirmText: "Yes, accept",
      confirmButtonColor: "bg-navy hover:bg-navy-hover",
      onConfirm: async () => {
        try {
          setAccepting(true);
          await acceptArticle(id);
          const response = await getArticleDetails(id);
          setArticle(extractArticle(response));
          showAlert({
            type: "success",
            title: "Article accepted",
            message: "The article has been marked as accepted.",
          });
        } catch (error) {
          showAlert({
            type: "error",
            title: "Failed to accept",
            message:
              getApiErrorMessage(error, "Could not accept the article"),
          });
        } finally {
          setAccepting(false);
        }
      },
    });
  };

  if (loading) return <LoadingSpinner />;
  if (!article) return null;

  const manuscriptUrl = article.manuscriptFile
    ? getFileUrl(article.manuscriptFile)
    : null;

  return (
    <>
      <div className="p-5 sm:p-6 max-w-5xl mx-auto">
        <ArticleDetailsHeader
          article={article}
          onBack={() => navigate("/dashboard/all-articles")}
          onOpenReject={() => setShowRejectModal(true)}
          onOpenRevision={() => setShowRevisionModal(true)}
          onAccept={handleAcceptArticle}
          accepting={accepting}
        />

        <div className="bg-white rounded-lg shadow-none border border-hairline overflow-hidden">
          <ArticleOverview article={article} manuscriptUrl={manuscriptUrl} />
          <ReviewerList
            reviewers={article.assignedReviewers}
            onAssign={() => setShowReviewerModal(true)}
            onRemove={handleRemoveReviewer}
          />
          <ArticleHistory history={article.history} />
        </div>
      </div>

      {showReviewerModal && (
        <AssignReviewersModal
          articleId={id}
          articleTitle={article.title}
          onClose={() => setShowReviewerModal(false)}
          onUpdated={setArticle}
          showAlert={showAlert}
        />
      )}

      {showRevisionModal && (
        <RevisionRequestModal
          articleId={id}
          onClose={() => setShowRevisionModal(false)}
          onUpdated={setArticle}
          showAlert={showAlert}
        />
      )}

      {showRejectModal && (
        <RejectArticleModal
          articleId={id}
          onClose={() => setShowRejectModal(false)}
          onUpdated={setArticle}
          showAlert={showAlert}
        />
      )}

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
