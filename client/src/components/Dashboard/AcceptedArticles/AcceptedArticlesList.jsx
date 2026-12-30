import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaDownload, FaCheckCircle } from "react-icons/fa";
import { uploadProofCopy, publishArticle } from "../../../api/admin.api";
import PublishArticleModal from "./PublishArticleModal";
import BaseModal from "../../Shared/BaseModal";
import AlertModal from "../../Shared/AlertModal";
import { useAlert } from "../../../hooks/useModals";

export default function AcceptedArticlesList({ articles, refresh }) {
  const navigate = useNavigate();
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadArticle, setUploadArticle] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofError, setProofError] = useState("");
  const { alertState, showAlert, closeAlert } = useAlert();

  const handleViewDetails = (article) => {
    navigate(`/dashboard/accepted-articles/${article._id}`);
  };

  const handleProofCopy = (article) => {
    setUploadArticle(article);
    setProofError("");
    setProofFile(null);
    setShowUploadModal(true);
  };

  const handleConfirmUpload = async () => {
    if (!proofFile) {
      setProofError("Please select a file");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("proofCopy", proofFile);

      await uploadProofCopy(uploadArticle._id, formData);

      showAlert({
        type: "success",
        title: "Proof Copy Uploaded!",
        message: "Proof copy has been uploaded successfully",
      });

      setShowUploadModal(false);
      refresh();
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

  const handlePublish = async (article) => {
    setSelectedArticle(article);
    setShowPublishModal(true);
  };

  const handleConfirmPublish = async (issueId) => {
    try {
      await publishArticle(selectedArticle._id, issueId);

      showAlert({
        type: "success",
        title: "Published!",
        message: `"${selectedArticle.title}" has been published successfully`,
      });

      setShowPublishModal(false);
      refresh();
    } catch (error) {
      showAlert({
        type: "error",
        title: "Publish Failed",
        message:
          getApiErrorMessage(error, "Failed to publish article. Please try again."),
      });
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-hairline overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-paper border-b border-hairline">
              <tr>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                  Authors
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                  Accepted Date
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-muted uppercase tracking-[0.08em]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {articles.map((article) => (
                <tr
                  key={article._id}
                  className="hover:bg-paper transition-colors"
                >
                  <td className="px-6 py-4 max-w-xs">
                    <div className="text-sm font-medium text-navy truncate">
                      {article.title}
                    </div>
                    <div className="text-xs text-muted truncate mt-1">
                      {article.abstract?.substring(0, 50)}...
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-navy">
                      {article.authors?.[0]?.name || "N/A"}
                    </div>
                    {article.authors && article.authors.length > 1 && (
                      <div className="text-xs text-muted">
                        +{article.authors.length - 1} more
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-navy-soft text-navy">
                      v{article.version || 1}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted">
                    {article.acceptedDate
                      ? new Date(article.acceptedDate).toLocaleDateString()
                      : new Date(article.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(article)}
                        title="View Details"
                        className="p-2 text-navy hover:bg-navy-soft rounded-md transition"
                      >
                        <FaEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleProofCopy(article)}
                        title="Upload Proof Copy"
                        disabled={uploading}
                        className="p-2 text-warning hover:bg-warning-soft rounded-md transition disabled:opacity-50"
                      >
                        <FaDownload className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePublish(article)}
                        title="Publish Article"
                        className="p-2 text-navy hover:bg-navy-soft rounded-md transition"
                      >
                        <FaCheckCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <PublishArticleModal
          article={selectedArticle}
          onClose={() => setShowPublishModal(false)}
          onConfirm={handleConfirmPublish}
        />
      )}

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
          Upload PDF or Document. Maximum file size: 5MB.
        </div>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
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
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />
    </>
  );
}
