import { unwrapApiData, getApiErrorMessage } from "../../utils/apiResponse.js";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { myArticleDetails, getFileUrl } from "../../api/article.api";
import { FaArrowLeft, FaTimes } from "react-icons/fa";
import StatusBadge from "../../components/Shared/StatusBadge";
import MyArticleDetailsBody from "../../components/Dashboard/MyArticles/MyArticleDetailsBody";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert } from "../../hooks/useModals";

export default function MyArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedComment, setSelectedComment] = useState(null);
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    // If no id provided, redirect to articles list
    if (!id) {
      navigate("/dashboard/articles");
      return;
    }

    const fetchArticleDetails = async () => {
      setLoading(true);
      try {
        const response = await myArticleDetails(id);
        setArticle(unwrapApiData(response));
      } catch (error) {
        showAlert({
          type: "error",
          title: "Error",
          message:
            getApiErrorMessage(error, "Failed to fetch article details"),
        });
        navigate("/dashboard/articles");
      } finally {
        setLoading(false);
      }
    };

    fetchArticleDetails();
  }, [id, navigate, showAlert]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!article) {
    return null;
  }

  const manuscriptUrl = article.manuscriptFile
    ? getFileUrl(article.manuscriptFile)
    : null;

  return (
    <>
      <div className="p-5 sm:p-6 max-w-5xl mx-auto">
      {/* Header with Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/articles")}
          className="flex items-center gap-2 text-muted hover:text-navy transition mb-4"
        >
          <FaArrowLeft />
          <span>Back to Articles</span>
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">Article Details</h1>
          <StatusBadge status={article.status} />
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-lg shadow-none border border-hairline overflow-hidden">
        <MyArticleDetailsBody
          article={article}
          onSelectComment={setSelectedComment}
          manuscriptUrl={manuscriptUrl}
        />

        {/* Comment Detail Modal */}
        {selectedComment && (
          <div className="fixed inset-0 bg-navy/15 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-none border border-hairline w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="bg-paper px-6 py-4 border-b border-hairline flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold font-serif text-navy">
                    Revision Comment Details
                  </h2>
                  {selectedComment.date && (
                    <p className="text-sm text-muted mt-1">
                      {new Date(selectedComment.date).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedComment(null)}
                  className="text-muted/70 hover:text-navy transition"
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {selectedComment.revisionType && (
                  <div className="mb-4 pb-4 border-b border-hairline">
                    <span
                      className={`inline-block px-3 py-1 text-xs rounded-full font-medium ${
                        selectedComment.revisionType === "minor_revision"
                          ? "bg-warning-soft text-warning"
                          : "bg-burgundy-soft text-burgundy"
                      }`}
                    >
                      {selectedComment.revisionType === "minor_revision"
                        ? "Minor Revision"
                        : "Major Revision"}
                    </span>
                  </div>
                )}
                <p className="text-ink whitespace-pre-wrap leading-relaxed text-justify">
                  {selectedComment.comment}
                </p>
              </div>

              {/* Modal Footer */}
              <div className="bg-paper px-6 py-4 border-t border-hairline flex justify-end gap-3">
                <button
                  onClick={() => setSelectedComment(null)}
                  className="px-4 py-2 bg-navy hover:bg-navy-hover text-white font-medium rounded-md transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>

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
