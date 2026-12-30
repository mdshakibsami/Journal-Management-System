import { getApiErrorMessage } from "../../../utils/apiResponse.js";
import { useState, useEffect } from "react";
import { updateArticle } from "../../../api/article.api";
import ArticleFormFields from "./ArticleFormFields";
import AlertModal from "../../Shared/AlertModal";
import BaseModal from "../../Shared/BaseModal";
import { useAlert } from "../../../hooks/useModals";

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
  const [pendingSuccess, setPendingSuccess] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();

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
      showAlert({
        type: "error",
        title: "Validation Error",
        message: "Please fix all errors before updating",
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

      showAlert({
        type: "success",
        title: "Success!",
        message: "Article updated successfully",
      });

      setErrors({});
      setPendingSuccess(true);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Update Failed",
        message: getApiErrorMessage(error, "Failed to update article"),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title="Edit Article"
        size="xxl"
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border border-line bg-white rounded-md text-ink hover:bg-navy-soft transition"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-article-form"
              disabled={isSubmitting}
              className="px-5 py-2 bg-navy text-white rounded-md hover:bg-navy-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Updating..." : "Update Article"}
            </button>
          </div>
        }
      >
        <form id="edit-article-form" onSubmit={handleSubmit} className="space-y-4">
          <ArticleFormFields
            formData={formData}
            errors={errors}
            authors={authors}
            handleInputChange={handleInputChange}
            handleFileChange={handleFileChange}
            handleAuthorChange={handleAuthorChange}
            handleCorrespondingChange={handleCorrespondingChange}
            addAuthor={addAuthor}
            removeAuthor={removeAuthor}
            isEdit
          />
        </form>
      </BaseModal>

      <AlertModal
        isOpen={alertState.isOpen}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        onClose={() => {
          closeAlert();
          if (pendingSuccess) {
            setPendingSuccess(false);
            onClose();
            if (onSuccess) {
              onSuccess();
            }
          }
        }}
      />
    </>
  );
}
