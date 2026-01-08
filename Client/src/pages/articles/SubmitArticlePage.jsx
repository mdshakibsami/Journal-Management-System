/**
 * Submit Article Page
 * Form for authors to submit new articles
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiUpload, HiX, HiPlus, HiTrash } from "react-icons/hi";
import toast from "react-hot-toast";
import {
  Card,
  Button,
  Input,
  Textarea,
  Select,
  FileUpload,
  Alert,
} from "../../components/common";
import { ROUTES, ARTICLE_STATUS } from "../../utils/constants";
import { useAuth } from "../../context/AuthContext";
// TODO: Uncomment when backend is ready
// import { submitArticle } from '../../services/articleService';
// import { getAllJournals } from '../../services/journalService';

/**
 * SubmitArticlePage Component
 */
const SubmitArticlePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // Form state
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    title: "",
    abstract: "",
    keywords: [""],
    journalId: "",
    articleType: "research",

    // Step 2: Authors
    authors: [
      {
        name: user?.fullName || "",
        email: user?.email || "",
        affiliation: "",
        isCorresponding: true,
      },
    ],

    // Step 3: Files
    manuscript: null,
    coverLetter: null,
    supplementaryFiles: [],
  });

  // Mock journals - TODO: Fetch from API
  const journals = [
    { value: "", label: "Select a journal" },
    { value: "1", label: "Journal of Computer Science" },
    { value: "2", label: "Journal of Environmental Studies" },
    { value: "3", label: "Journal of Medical Sciences" },
    { value: "4", label: "Journal of Social Sciences" },
  ];

  const articleTypes = [
    { value: "research", label: "Research Article" },
    { value: "review", label: "Review Article" },
    { value: "case-study", label: "Case Study" },
    { value: "short-communication", label: "Short Communication" },
  ];

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle keyword change
  const handleKeywordChange = (index, value) => {
    setFormData((prev) => {
      const keywords = [...prev.keywords];
      keywords[index] = value;
      return { ...prev, keywords };
    });
  };

  // Add keyword
  const addKeyword = () => {
    if (formData.keywords.length < 10) {
      setFormData((prev) => ({
        ...prev,
        keywords: [...prev.keywords, ""],
      }));
    }
  };

  // Remove keyword
  const removeKeyword = (index) => {
    if (formData.keywords.length > 1) {
      setFormData((prev) => ({
        ...prev,
        keywords: prev.keywords.filter((_, i) => i !== index),
      }));
    }
  };

  // Handle author change
  const handleAuthorChange = (index, field, value) => {
    setFormData((prev) => {
      const authors = [...prev.authors];
      authors[index] = { ...authors[index], [field]: value };
      return { ...prev, authors };
    });
  };

  // Add author
  const addAuthor = () => {
    if (formData.authors.length < 10) {
      setFormData((prev) => ({
        ...prev,
        authors: [
          ...prev.authors,
          { name: "", email: "", affiliation: "", isCorresponding: false },
        ],
      }));
    }
  };

  // Remove author
  const removeAuthor = (index) => {
    if (formData.authors.length > 1) {
      setFormData((prev) => ({
        ...prev,
        authors: prev.authors.filter((_, i) => i !== index),
      }));
    }
  };

  // Set corresponding author
  const setCorrespondingAuthor = (index) => {
    setFormData((prev) => ({
      ...prev,
      authors: prev.authors.map((author, i) => ({
        ...author,
        isCorresponding: i === index,
      })),
    }));
  };

  // Handle file change
  const handleFileChange = (name, file) => {
    setFormData((prev) => ({ ...prev, [name]: file }));
  };

  // Validate step
  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.title.trim()) {
          toast.error("Please enter a title");
          return false;
        }
        if (!formData.abstract.trim() || formData.abstract.length < 100) {
          toast.error("Abstract must be at least 100 characters");
          return false;
        }
        if (!formData.journalId) {
          toast.error("Please select a journal");
          return false;
        }
        if (formData.keywords.filter((k) => k.trim()).length < 3) {
          toast.error("Please add at least 3 keywords");
          return false;
        }
        return true;

      case 2: {
        const validAuthors = formData.authors.filter(
          (a) => a.name.trim() && a.email.trim()
        );
        if (validAuthors.length === 0) {
          toast.error("Please add at least one author");
          return false;
        }
        if (!formData.authors.some((a) => a.isCorresponding)) {
          toast.error("Please select a corresponding author");
          return false;
        }
        return true;
      }

      case 3:
        if (!formData.manuscript) {
          toast.error("Please upload your manuscript");
          return false;
        }
        return true;

      default:
        return true;
    }
  };

  // Navigate steps
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep(3)) return;

    try {
      setIsSubmitting(true);

      // Prepare submission data
      const submissionData = {
        title: formData.title,
        abstract: formData.abstract,
        keywords: formData.keywords.filter((k) => k.trim()),
        journalId: formData.journalId,
        articleType: formData.articleType,
        authors: formData.authors.filter((a) => a.name.trim()),
        manuscript: formData.manuscript,
        coverLetter: formData.coverLetter,
        supplementaryFiles: formData.supplementaryFiles,
      };

      // TODO: Replace with actual API call
      // await submitArticle(submissionData);
      console.log("Submitting article:", submissionData);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      toast.success("Article submitted successfully!");
      navigate(ROUTES.MY_SUBMISSIONS);
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to submit article. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Submit Article
        </h1>
        <p className="text-gray-600">
          Submit your manuscript for peer review and publication.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                  step < currentStep
                    ? "bg-blue-600 text-white"
                    : step === currentStep
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {step < currentStep ? "✓" : step}
              </div>
              {step < 3 && (
                <div
                  className={`w-full h-1 mx-2 ${
                    step < currentStep ? "bg-blue-600" : "bg-gray-200"
                  }`}
                  style={{ width: "80px" }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-sm text-gray-600">Basic Info</span>
          <span className="text-sm text-gray-600">Authors</span>
          <span className="text-sm text-gray-600">Files</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Basic Information
            </h2>

            <div className="space-y-6">
              <Select
                label="Target Journal *"
                name="journalId"
                value={formData.journalId}
                onChange={handleChange}
                options={journals}
                required
              />

              <Select
                label="Article Type *"
                name="articleType"
                value={formData.articleType}
                onChange={handleChange}
                options={articleTypes}
                required
              />

              <Input
                label="Article Title *"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter the full title of your article"
                required
              />

              <Textarea
                label="Abstract *"
                name="abstract"
                value={formData.abstract}
                onChange={handleChange}
                placeholder="Provide a comprehensive abstract (200-350 words)"
                rows={6}
                helperText={`${formData.abstract.length} characters (minimum 100)`}
                required
              />

              {/* Keywords */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keywords * (minimum 3, maximum 10)
                </label>
                <div className="space-y-2">
                  {formData.keywords.map((keyword, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={keyword}
                        onChange={(e) =>
                          handleKeywordChange(index, e.target.value)
                        }
                        placeholder={`Keyword ${index + 1}`}
                        className="mb-0"
                      />
                      {formData.keywords.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeKeyword(index)}
                        >
                          <HiX className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                {formData.keywords.length < 10 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={addKeyword}
                    className="mt-2"
                  >
                    <HiPlus className="h-4 w-4 mr-1" />
                    Add Keyword
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Step 2: Authors */}
        {currentStep === 2 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Authors Information
            </h2>

            <Alert variant="info" className="mb-6">
              Add all authors in the order they should appear in the
              publication. Mark one author as the corresponding author.
            </Alert>

            <div className="space-y-6">
              {formData.authors.map((author, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-lg ${
                    author.isCorresponding
                      ? "border-blue-300 bg-blue-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900">
                      Author {index + 1}
                      {author.isCorresponding && (
                        <span className="ml-2 text-blue-600 text-sm">
                          (Corresponding Author)
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-2">
                      {!author.isCorresponding && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setCorrespondingAuthor(index)}
                        >
                          Set as Corresponding
                        </Button>
                      )}
                      {formData.authors.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAuthor(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <HiTrash className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name *"
                      value={author.name}
                      onChange={(e) =>
                        handleAuthorChange(index, "name", e.target.value)
                      }
                      placeholder="e.g., Dr. John Smith"
                      required
                    />
                    <Input
                      label="Email *"
                      type="email"
                      value={author.email}
                      onChange={(e) =>
                        handleAuthorChange(index, "email", e.target.value)
                      }
                      placeholder="e.g., john.smith@university.edu"
                      required
                    />
                    <Input
                      label="Affiliation"
                      value={author.affiliation}
                      onChange={(e) =>
                        handleAuthorChange(index, "affiliation", e.target.value)
                      }
                      placeholder="e.g., Department of CS, XYZ University"
                      className="md:col-span-2"
                    />
                  </div>
                </div>
              ))}

              {formData.authors.length < 10 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={addAuthor}
                  className="w-full"
                >
                  <HiPlus className="h-4 w-4 mr-1" />
                  Add Another Author
                </Button>
              )}
            </div>
          </Card>
        )}

        {/* Step 3: Files */}
        {currentStep === 3 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Upload Files
            </h2>

            <Alert variant="info" className="mb-6">
              Accepted formats: PDF, DOCX (max 20MB). Ensure your manuscript is
              properly formatted according to the journal guidelines.
            </Alert>

            <div className="space-y-6">
              {/* Manuscript */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Manuscript * (PDF or DOCX)
                </label>
                <FileUpload
                  accept=".pdf,.docx"
                  maxSize={20 * 1024 * 1024}
                  onChange={(file) => handleFileChange("manuscript", file)}
                />
                {formData.manuscript && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
                    <HiUpload className="h-4 w-4" />
                    {formData.manuscript.name}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFileChange("manuscript", null)}
                      className="text-red-600"
                    >
                      <HiX className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Cover Letter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cover Letter (Optional - PDF or DOCX)
                </label>
                <FileUpload
                  accept=".pdf,.docx"
                  maxSize={5 * 1024 * 1024}
                  onChange={(file) => handleFileChange("coverLetter", file)}
                />
                {formData.coverLetter && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
                    <HiUpload className="h-4 w-4" />
                    {formData.coverLetter.name}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFileChange("coverLetter", null)}
                      className="text-red-600"
                    >
                      <HiX className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Submission Agreement */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">
                Submission Agreement
              </h3>
              <p className="text-sm text-gray-600">
                By submitting this manuscript, I confirm that:
              </p>
              <ul className="text-sm text-gray-600 list-disc list-inside mt-2 space-y-1">
                <li>
                  This work is original and has not been published elsewhere
                </li>
                <li>All authors have approved the submission</li>
                <li>There are no conflicts of interest to declare</li>
                <li>Proper citations and permissions have been obtained</li>
              </ul>
            </div>
          </Card>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          {currentStep < totalSteps ? (
            <Button type="button" variant="primary" onClick={nextStep}>
              Next Step
            </Button>
          ) : (
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              <HiUpload className="h-5 w-5 mr-2" />
              Submit Article
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SubmitArticlePage;
