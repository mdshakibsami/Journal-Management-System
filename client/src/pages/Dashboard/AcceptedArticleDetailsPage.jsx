import { getApiErrorMessage } from "../../utils/apiResponse.js";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { getAcceptedArticleDetails, uploadProofCopy, publishArticle } from "../../api/admin.api";
import PublishArticleModal from "../../components/Dashboard/AcceptedArticles/PublishArticleModal";
import AcceptedArticleOverview from "../../components/Dashboard/AcceptedArticles/AcceptedArticleOverview";
import BaseModal from "../../components/Shared/BaseModal";
import AlertModal from "../../components/Shared/AlertModal";
import LoadingSpinner from "../../components/Shared/LoadingSpinner";
import { useAlert } from "../../hooks/useModals";

export default function AcceptedArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [proofError, setProofError] = useState("");
  const [pendingPublishedNavigation, setPendingPublishedNavigation] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        const response = await getAcceptedArticleDetails(id);
        setArticle(response.data?.data);
      } catch (error) {
        showAlert({
          type: "error",
          title: "Failed to Load Article",
          message:
            getApiErrorMessage(error, "Could not fetch article details"),
        });
        navigate("/dashboard/accepted-articles");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, navigate, showAlert]);

  const handleUploadProofCopy = () => {
    setProofError("");
    setProofFile(null);
    setShowUploadModal(true);
  };

  const handleConfirmUpload = async () => {
    if (!proofFile) {
      setProofError("Please select a PDF file");
      return;
    }
    if (proofFile.type !== "application/pdf") {
      setProofError("File must be a PDF");
      return;
    }
    if (proofFile.size > 5 * 1024 * 1024) {
      setProofError("Maximum file size is 5MB");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("proofCopy", proofFile);

      await uploadProofCopy(id, formData);

      showAlert({
        type: "success",
        title: "Proof Copy Uploaded!",
        message: "Proof copy has been uploaded successfully",
      });

      const response = await getAcceptedArticleDetails(id);
      setArticle(response.data?.data);
      setShowUploadModal(false);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Upload Failed",
        message:
          getApiErrorMessage(error, "Failed to upload proof copy. Please try again."),
      });
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = () => {
    setShowPublishModal(true);
  };

  const handleConfirmPublish = async (issueId) => {
    try {
      await publishArticle(id, issueId);

      showAlert({
        type: "success",
        title: "Published!",
        message: "Article has been published successfully",
      });

      setShowPublishModal(false);
      setPendingPublishedNavigation(true);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Publish Failed",
        message:
          getApiErrorMessage(error, "Failed to publish article. Please try again."),
      });
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!article) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted">Article not found</p>
      </div>
    );
  }

  return (
    <>
      <div className="p-5 sm:p-6 bg-paper min-h-screen">
        {/* Header with Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/dashboard/accepted-articles")}
            className="flex items-center gap-2 text-navy hover:text-navy font-medium mb-4"
          >
            <FaArrowLeft className="w-4 h-4" />
            Back to Accepted Articles
          </button>
        </div>

        <AcceptedArticleOverview
          article={article}
          uploading={uploading}
          onUploadProofCopy={handleUploadProofCopy}
          onPublish={handlePublish}
        />

      {/* Publish Modal */}
      {showPublishModal && (
        <PublishArticleModal
          article={article}
          onClose={() => setShowPublishModal(false)}
          onConfirm={handleConfirmPublish}
        />
      )}
      </div>

      {/* Upload Proof Copy Modal */}
      <BaseModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Proof Copy"
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowUploadModal(false)}
              className="px-4 py-2 text-ink bg-white border border-line rounded-md hover:bg-paper transition font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmUpload}
              disabled={uploading}
              className={`px-4 py-2 rounded-md transition font-medium ${
                uploading
                  ? "bg-line text-muted cursor-not-allowed"
                  : "bg-navy text-white hover:bg-navy-hover"
              }`}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        }
      >
        <div className="text-sm text-ink mb-3">
          Upload PDF (Proof Copy). Maximum file size: 5MB.
        </div>
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => {
            setProofError("");
            setProofFile(e.target.files?.[0] || null);
          }}
          className="w-full px-3 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20"
        />
        {proofError && (
          <p className="text-xs text-burgundy mt-2">{proofError}</p>
        )}
      </BaseModal>

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={() => {
          closeAlert();
          if (pendingPublishedNavigation) {
            setPendingPublishedNavigation(false);
            navigate("/dashboard/accepted-articles");
          }
        }}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />
    </>
  );
}
