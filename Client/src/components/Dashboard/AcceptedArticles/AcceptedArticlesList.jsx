import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaEye,
  FaDownload,
  FaCheckCircle,
} from "react-icons/fa";
import Swal from "sweetalert2";
import {
  uploadProofCopy,
  publishArticle,
} from "../../../api/admin.api";
import PublishArticleModal from "./PublishArticleModal";

export default function AcceptedArticlesList({ articles, refresh }) {
  const navigate = useNavigate();
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleViewDetails = (article) => {
    navigate(`/dashboard/accepted-articles/${article._id}`);
  };

  const handleProofCopy = async (article) => {
    const { value: file } = await Swal.fire({
      title: "Upload Proof Copy",
      html: `
        <div class="text-left">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Upload PDF or Document
          </label>
          <input 
            id="proof-file" 
            type="file" 
            accept=".pdf,.doc,.docx"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Upload",
      confirmButtonColor: "#16a34a",
      cancelButtonColor: "#6b7280",
      customClass: {
        popup: "rounded-lg",
        title: "text-lg",
        htmlContainer: "text-left text-sm",
      },
      didOpen: (popup) => {
        popup.style.padding = "1.5rem";
      },
      preConfirm: () => {
        const fileInput = document.getElementById("proof-file");
        if (!fileInput.files[0]) {
          Swal.showValidationMessage("Please select a file");
          return null;
        }
        return fileInput.files[0];
      },
    });

    if (file) {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("proofCopy", file);

        await uploadProofCopy(article._id, formData);

        Swal.fire({
          icon: "success",
          title: "Proof Copy Uploaded!",
          text: "Proof copy has been uploaded successfully",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });

        refresh();
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Upload Failed",
          text:
            error.response?.data?.message ||
            "Failed to upload proof copy. Please try again.",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });
      } finally {
        setUploading(false);
      }
    }
  };

  const handlePublish = async (article) => {
    setSelectedArticle(article);
    setShowPublishModal(true);
  };

  const handleConfirmPublish = async (issueId) => {
    try {
      await publishArticle(selectedArticle._id, issueId);

      Swal.fire({
        icon: "success",
        title: "Published!",
        text: `"${selectedArticle.title}" has been published successfully`,
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });

      setShowPublishModal(false);
      refresh();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Publish Failed",
        text:
          error.response?.data?.message ||
          "Failed to publish article. Please try again.",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Authors
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Accepted Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {articles.map((article) => (
                <tr
                  key={article._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 max-w-xs">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {article.title}
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-1">
                      {article.abstract?.substring(0, 50)}...
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {article.authors?.[0]?.name || "N/A"}
                    </div>
                    {article.authors && article.authors.length > 1 && (
                      <div className="text-xs text-gray-500">
                        +{article.authors.length - 1} more
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      v{article.version || 1}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {article.acceptedDate
                      ? new Date(article.acceptedDate).toLocaleDateString()
                      : new Date(article.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleViewDetails(article)}
                        title="View Details"
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      >
                        <FaEye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleProofCopy(article)}
                        title="Upload Proof Copy"
                        disabled={uploading}
                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition disabled:opacity-50"
                      >
                        <FaDownload className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePublish(article)}
                        title="Publish Article"
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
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
    </>
  );
}
