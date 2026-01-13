import React, { useState, useEffect } from "react";
import { FaTimes, FaPlus, FaTrash, FaUser, FaFileUpload } from "react-icons/fa";
import Swal from "sweetalert2";
import { updateArticle } from "../../../api/article.api";

export default function EditArticle({ isOpen, onClose, article, onSuccess }) {
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    keywords: "",
    manuscriptFile: null,
  });

  const [authors, setAuthors] = useState([
    {
      name: "",
      affiliation: "",
      ORCID: "",
      email: "",
      isCorresponding: false,
    },
  ]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize form with article data when modal opens
  useEffect(() => {
    if (isOpen && article) {
      setFormData({
        title: article.title || "",
        abstract: article.abstract || "",
        keywords: article.keywords?.join(", ") || "",
        manuscriptFile: null, // Don't pre-populate file
      });

      // Set authors from article
      if (article.authors && article.authors.length > 0) {
        setAuthors(
          article.authors.map((author) => ({
            name: author.name || "",
            affiliation: author.affiliation || "",
            ORCID: author.ORCID || "",
            email: author.email || "",
            isCorresponding: author.isCorresponding || false,
          }))
        );
      }

      setErrors({});
    }
  }, [isOpen, article]);

  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length < 10) {
      newErrors.title = "Title must be at least 10 characters";
    }

    // Abstract validation
    if (!formData.abstract.trim()) {
      newErrors.abstract = "Abstract is required";
    } else if (formData.abstract.trim().length < 50) {
      newErrors.abstract = "Abstract must be at least 50 characters";
    }

    // Keywords validation
    if (!formData.keywords.trim()) {
      newErrors.keywords = "Keywords are required";
    } else {
      const keywordArray = formData.keywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k);
      if (keywordArray.length < 3) {
        newErrors.keywords = "At least 3 keywords are required";
      }
    }

    // Manuscript validation (optional on update)
    if (formData.manuscriptFile) {
      if (formData.manuscriptFile.type !== "application/pdf") {
        newErrors.manuscriptFile = "Only PDF files are allowed";
      } else if (formData.manuscriptFile.size > 10 * 1024 * 1024) {
        newErrors.manuscriptFile = "File size must be less than 10MB";
      }
    }

    // Authors validation
    const authorErrors = [];
    let hasCorrespondingAuthor = false;

    authors.forEach((author, index) => {
      const authorError = {};

      if (!author.name.trim()) {
        authorError.name = "Author name is required";
      }

      if (author.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(author.email)) {
        authorError.email = "Invalid email format";
      }

      if (author.ORCID && !/^\d{4}-\d{4}-\d{4}-\d{3}[0-9X]$/.test(author.ORCID)) {
        authorError.ORCID = "Invalid ORCID format (e.g., 0000-0002-1825-0097)";
      }

      if (author.isCorresponding) {
        hasCorrespondingAuthor = true;
        if (!author.email.trim()) {
          authorError.email = "Corresponding author must have an email";
        }
      }

      if (Object.keys(authorError).length > 0) {
        authorErrors[index] = authorError;
      }
    });

    if (authors.length === 0) {
      newErrors.authors = "At least one author is required";
    } else if (!hasCorrespondingAuthor) {
      newErrors.correspondingAuthor = "Please select a corresponding author";
    }

    if (authorErrors.length > 0) {
      newErrors.authorFields = authorErrors;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({
      ...prev,
      manuscriptFile: file,
    }));
    if (errors.manuscriptFile) {
      setErrors((prev) => ({ ...prev, manuscriptFile: "" }));
    }
  };

  const handleAuthorChange = (index, field, value) => {
    const newAuthors = [...authors];
    newAuthors[index][field] = value;
    setAuthors(newAuthors);

    // Clear error for this field
    if (errors.authorFields?.[index]?.[field]) {
      const newErrors = { ...errors };
      delete newErrors.authorFields[index][field];
      if (Object.keys(newErrors.authorFields[index]).length === 0) {
        delete newErrors.authorFields[index];
      }
      setErrors(newErrors);
    }
  };

  const handleCorrespondingChange = (index) => {
    const newAuthors = authors.map((author, i) => ({
      ...author,
      isCorresponding: i === index,
    }));
    setAuthors(newAuthors);
    if (errors.correspondingAuthor) {
      setErrors((prev) => ({ ...prev, correspondingAuthor: "" }));
    }
  };

  const addAuthor = () => {
    setAuthors([
      ...authors,
      {
        name: "",
        affiliation: "",
        ORCID: "",
        email: "",
        isCorresponding: false,
      },
    ]);
  };

  const removeAuthor = (index) => {
    if (authors.length > 1) {
      const newAuthors = authors.filter((_, i) => i !== index);
      setAuthors(newAuthors);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: "Please fix all errors before updating",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const data = new FormData();
      data.append("title", formData.title.trim());
      data.append("abstract", formData.abstract.trim());
      data.append("keywords", formData.keywords.trim());
      
      // Only append manuscript if a new one is selected
      if (formData.manuscriptFile) {
        data.append("manuscript", formData.manuscriptFile);
      }
      
      data.append("authors", JSON.stringify(authors));

      await updateArticle(article._id, data);

      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Article updated successfully",
        customClass: {
          popup: "rounded-lg",
          title: "text-lg",
          htmlContainer: "text-sm",
        },
        didOpen: (popup) => {
          popup.style.padding = "1.5rem";
        },
      });

      setErrors({});
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || "Failed to update article",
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
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Edit Article</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Article Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.title ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter article title"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>

          {/* Abstract */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Abstract *
            </label>
            <textarea
              name="abstract"
              value={formData.abstract}
              onChange={handleInputChange}
              rows="6"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.abstract ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter article abstract (minimum 50 characters)"
            />
            {errors.abstract && (
              <p className="mt-1 text-sm text-red-600">{errors.abstract}</p>
            )}
          </div>

          {/* Keywords */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords *
            </label>
            <input
              type="text"
              name="keywords"
              value={formData.keywords}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.keywords ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter keywords separated by commas (minimum 3)"
            />
            {errors.keywords && (
              <p className="mt-1 text-sm text-red-600">{errors.keywords}</p>
            )}
          </div>

          {/* Manuscript File */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Manuscript PDF (Optional - leave empty to keep current)
            </label>
            <div className="flex items-center gap-3">
              <label className="flex-1 cursor-pointer">
                <div
                  className={`flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-lg hover:bg-gray-50 transition ${
                    errors.manuscriptFile ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <FaFileUpload className="text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {formData.manuscriptFile
                      ? formData.manuscriptFile.name
                      : "Choose PDF file (max 10MB) - optional"}
                  </span>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            {errors.manuscriptFile && (
              <p className="mt-1 text-sm text-red-600">{errors.manuscriptFile}</p>
            )}
          </div>

          {/* Authors Section */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Authors *
              </label>
              <button
                type="button"
                onClick={addAuthor}
                className="flex items-center gap-2 px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
              >
                <FaPlus /> Add Author
              </button>
            </div>

            {errors.authors && (
              <p className="mb-2 text-sm text-red-600">{errors.authors}</p>
            )}
            {errors.correspondingAuthor && (
              <p className="mb-2 text-sm text-red-600">{errors.correspondingAuthor}</p>
            )}

            <div className="space-y-4">
              {authors.map((author, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-medium text-gray-700 flex items-center gap-2">
                      <FaUser className="text-gray-400" />
                      Author {index + 1}
                    </h4>
                    {authors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeAuthor(index)}
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Name */}
                    <div>
                      <input
                        type="text"
                        value={author.name}
                        onChange={(e) =>
                          handleAuthorChange(index, "name", e.target.value)
                        }
                        placeholder="Full Name *"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.name
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.authorFields?.[index]?.name && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.authorFields[index].name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <input
                        type="email"
                        value={author.email}
                        onChange={(e) =>
                          handleAuthorChange(index, "email", e.target.value)
                        }
                        placeholder="Email"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.email
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.authorFields?.[index]?.email && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.authorFields[index].email}
                        </p>
                      )}
                    </div>

                    {/* Affiliation */}
                    <div>
                      <input
                        type="text"
                        value={author.affiliation}
                        onChange={(e) =>
                          handleAuthorChange(index, "affiliation", e.target.value)
                        }
                        placeholder="Affiliation"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    {/* ORCID */}
                    <div>
                      <input
                        type="text"
                        value={author.ORCID}
                        onChange={(e) =>
                          handleAuthorChange(index, "ORCID", e.target.value)
                        }
                        placeholder="ORCID (0000-0000-0000-0000)"
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${
                          errors.authorFields?.[index]?.ORCID
                            ? "border-red-500"
                            : "border-gray-300"
                        }`}
                      />
                      {errors.authorFields?.[index]?.ORCID && (
                        <p className="mt-1 text-xs text-red-600">
                          {errors.authorFields[index].ORCID}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Corresponding Author Radio */}
                  <div className="mt-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="correspondingAuthor"
                        checked={author.isCorresponding}
                        onChange={() => handleCorrespondingChange(index)}
                        className="w-4 h-4 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-700">
                        Set as Corresponding Author
                      </span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Updating..." : "Update Article"}
          </button>
        </div>
      </div>
    </div>
  );
}
