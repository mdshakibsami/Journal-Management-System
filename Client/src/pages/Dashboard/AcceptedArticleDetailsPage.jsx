import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaSpinner,
  FaArrowLeft,
  FaDownload,
  FaCheckCircle,
  FaFile,
  FaUser,
  FaCalendar,
  FaTag,
  FaUsers,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { getAcceptedArticleDetails, uploadProofCopy, publishArticle } from "../../api/admin.api";
import PublishArticleModal from "../../components/Dashboard/AcceptedArticles/PublishArticleModal";

export default function AcceptedArticleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      setLoading(true);
      try {
        const response = await getAcceptedArticleDetails(id);
        setArticle(response.data?.data);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Failed to Load Article",
          text:
            error.response?.data?.message || "Could not fetch article details",
          customClass: {
            popup: "rounded-lg",
            title: "text-lg",
            htmlContainer: "text-sm",
          },
          didOpen: (popup) => {
            popup.style.padding = "1.5rem";
          },
        });
        navigate("/dashboard/accepted-articles");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, navigate]);

  const handleUploadProofCopy = async () => {
    const { value: file } = await Swal.fire({
      title: "Upload Proof Copy",
      html: `
        <div class="text-left">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Upload PDF (Proof Copy)
          </label>
          <input 
            id="proof-file" 
            type="file" 
            accept=".pdf"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <p class="text-xs text-gray-500 mt-2">Maximum file size: 5MB</p>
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
        if (fileInput.files[0].type !== "application/pdf") {
          Swal.showValidationMessage("File must be a PDF");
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

        await uploadProofCopy(id, formData);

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

        // Refresh article data
        const response = await getAcceptedArticleDetails(id);
        setArticle(response.data?.data);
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

  const handlePublish = () => {
    setShowPublishModal(true);
  };

  const handleConfirmPublish = async (issueId) => {
    try {
      await publishArticle(id, issueId);

      Swal.fire({
        icon: "success",
        title: "Published!",
        text: "Article has been published successfully",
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
      navigate("/dashboard/accepted-articles");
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <FaSpinner className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-600">Article not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header with Back Button */}
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/accepted-articles")}
          className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium mb-4"
        >
          <FaArrowLeft className="w-4 h-4" />
          Back to Accepted Articles
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Article Header */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {article.title}
          </h1>
          <p className="text-gray-600 leading-relaxed mb-4">
            {article.abstract}
          </p>

          {/* Quick Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-700 font-medium mb-1">Status</p>
              <p className="text-lg font-semibold text-blue-900">
                {article.status?.toUpperCase()}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-purple-700 font-medium mb-1">
                Version
              </p>
              <p className="text-lg font-semibold text-purple-900">
                v{article.version || 1}
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-700 font-medium mb-1">
                Submitted
              </p>
              <p className="text-lg font-semibold text-green-900">
                {new Date(article.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4">
              <p className="text-sm text-orange-700 font-medium mb-1">
                Accepted
              </p>
              <p className="text-lg font-semibold text-orange-900">
                {article.updatedAt
                  ? new Date(article.updatedAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Authors */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaUsers className="w-5 h-5 text-blue-600" />
            Authors
          </h2>
          <div className="space-y-3">
            {article.authors && article.authors.length > 0 ? (
              article.authors.map((author, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {author.name}
                        {author.isCorresponding && (
                          <span className="ml-2 inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                            Corresponding
                          </span>
                        )}
                      </p>
                      {author.email && (
                        <p className="text-sm text-gray-600 mt-1">
                          {author.email}
                        </p>
                      )}
                      {author.affiliation && (
                        <p className="text-sm text-gray-600">
                          {author.affiliation}
                        </p>
                      )}
                      {author.ORCID && (
                        <p className="text-sm text-gray-600">
                          ORCID: {author.ORCID}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No authors listed</p>
            )}
          </div>
        </div>

        {/* Keywords */}
        {article.keywords && article.keywords.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaTag className="w-5 h-5 text-green-600" />
              Keywords
            </h2>
            <div className="flex flex-wrap gap-2">
              {article.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Reviewers */}
        {console.log(article)}
        {article.assignedReviewers && article.assignedReviewers.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaUser className="w-5 h-5 text-purple-600" />
              Assigned Reviewers
            </h2>
            <div className="space-y-3">
              {article.assignedReviewers.map((reviewer, index) => (
                <div
                  key={index}
                  className="border border-purple-200 rounded-lg p-4 bg-purple-50"
                >
                  <p className="font-semibold text-gray-900">
                    {reviewer.userId?.name || "Unknown"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {reviewer.userId?.email || "N/A"}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Assigned on {new Date(reviewer.assignedAt).toLocaleDateString()}
                  </p>
                  <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                    reviewer.status === "completed"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {reviewer.status?.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Section */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaFile className="w-5 h-5 text-orange-600" />
            Files
          </h2>
          <div className="space-y-3">
            {/* Manuscript */}
            <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-3">
                <FaFile className="w-5 h-5 text-red-500" />
                <div>
                  <p className="font-semibold text-gray-900">Manuscript</p>
                  <p className="text-sm text-gray-600">
                    {article.manuscriptFile}
                  </p>
                </div>
              </div>
              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                <FaDownload className="w-5 h-5" />
              </button>
            </div>

            {/* Proof Copy */}
            <div className="border border-gray-200 rounded-lg p-4">
              {article.proofCopyFile ? (
                <div className="flex items-center justify-between bg-green-50">
                  <div className="flex items-center gap-3 flex-1">
                    <FaFile className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-semibold text-gray-900">Proof Copy</p>
                      <p className="text-sm text-gray-600">
                        {article.proofCopyFile}
                      </p>
                    </div>
                  </div>
                  <button className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition">
                    <FaDownload className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="text-center py-6 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-gray-600 mb-3">No proof copy uploaded</p>
                  <button
                    onClick={handleUploadProofCopy}
                    disabled={uploading}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition disabled:bg-gray-400"
                  >
                    {uploading ? (
                      <>
                        <FaSpinner className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <FaDownload className="w-4 h-4" />
                        Upload Proof Copy
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex gap-3">
          {article.proofCopyFile ? (
            <button
              onClick={handlePublish}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
            >
              <FaCheckCircle className="w-5 h-5" />
              Publish Article
            </button>
          ) : (
            <button
              onClick={handleUploadProofCopy}
              disabled={uploading}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium disabled:bg-gray-400"
            >
              {uploading ? (
                <>
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FaDownload className="w-5 h-5" />
                  Upload Proof Copy First
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <PublishArticleModal
          article={article}
          onClose={() => setShowPublishModal(false)}
          onConfirm={handleConfirmPublish}
        />
      )}
    </div>
  );
}
