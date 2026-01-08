/**
 * Submit Review Page
 * Form for reviewers to submit their review
 */

import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  HiArrowLeft,
  HiSave,
  HiPaperAirplane,
  HiDocumentText,
  HiDownload,
} from "react-icons/hi";
import toast from "react-hot-toast";
import {
  Card,
  Button,
  Textarea,
  Select,
  Spinner,
  Alert,
  ConfirmModal,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
// TODO: Uncomment when backend is ready
// import { getReviewAssignment, submitReview, saveReviewDraft } from '../../services/articleService';

/**
 * SubmitReviewPage Component
 */
const SubmitReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  // Review form state
  const [reviewData, setReviewData] = useState({
    recommendation: "",
    confidentialComments: "",
    commentsToAuthor: "",
    qualityScore: "",
    originalityScore: "",
    clarityScore: "",
    significanceScore: "",
  });

  // Recommendation options
  const recommendations = [
    { value: "", label: "Select recommendation" },
    { value: "accept", label: "Accept" },
    { value: "minor-revision", label: "Minor Revision" },
    { value: "major-revision", label: "Major Revision" },
    { value: "reject", label: "Reject" },
  ];

  // Score options
  const scores = [
    { value: "", label: "Select score" },
    { value: "5", label: "5 - Excellent" },
    { value: "4", label: "4 - Good" },
    { value: "3", label: "3 - Average" },
    { value: "2", label: "2 - Below Average" },
    { value: "1", label: "1 - Poor" },
  ];

  // Fetch assignment details
  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        setIsLoading(true);

        // TODO: Replace with actual API call
        // const response = await getReviewAssignment(id);
        // setAssignment(response.data);
        // if (response.data.reviewDraft) {
        //   setReviewData(response.data.reviewDraft);
        // }

        // Mock data
        await new Promise((resolve) => setTimeout(resolve, 500));

        setAssignment({
          _id: id,
          article: {
            _id: "a1",
            title:
              "Machine Learning in Healthcare: Opportunities and Challenges",
            abstract:
              "This paper explores the application of machine learning techniques in healthcare settings, examining both the potential benefits and the challenges that need to be addressed for successful implementation.",
            journal: { name: "Journal of Medical Sciences" },
            keywords: [
              "machine learning",
              "healthcare",
              "AI",
              "medical diagnosis",
            ],
            manuscriptUrl: "#",
          },
          status: "in-progress",
          assignedAt: "2026-01-08",
          deadline: "2026-01-22",
        });
      } catch (error) {
        console.error("Error fetching assignment:", error);
        toast.error("Failed to load assignment");
        navigate(ROUTES.REVIEW_ASSIGNMENTS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignment();
  }, [id, navigate]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setReviewData((prev) => ({ ...prev, [name]: value }));
  };

  // Save draft
  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);

      // TODO: Replace with actual API call
      // await saveReviewDraft(id, reviewData);

      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success("Draft saved successfully");
    } catch (error) {
      console.error("Error saving draft:", error);
      toast.error("Failed to save draft");
    } finally {
      setIsSaving(false);
    }
  };

  // Validate form
  const validateForm = () => {
    if (!reviewData.recommendation) {
      toast.error("Please select a recommendation");
      return false;
    }
    if (
      !reviewData.commentsToAuthor.trim() ||
      reviewData.commentsToAuthor.length < 100
    ) {
      toast.error("Comments to author must be at least 100 characters");
      return false;
    }
    if (
      !reviewData.qualityScore ||
      !reviewData.originalityScore ||
      !reviewData.clarityScore ||
      !reviewData.significanceScore
    ) {
      toast.error("Please provide all scores");
      return false;
    }
    return true;
  };

  // Submit review
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      // TODO: Replace with actual API call
      // await submitReview(id, reviewData);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Review submitted successfully");
      navigate(ROUTES.REVIEW_ASSIGNMENTS);
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review");
    } finally {
      setIsSubmitting(false);
      setShowSubmitConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Alert variant="error">Assignment not found</Alert>
        <Link to={ROUTES.REVIEW_ASSIGNMENTS}>
          <Button variant="outline" className="mt-4">
            <HiArrowLeft className="h-5 w-5 mr-2" />
            Back to Assignments
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link
        to={ROUTES.REVIEW_ASSIGNMENTS}
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <HiArrowLeft className="h-5 w-5 mr-2" />
        Back to Assignments
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Submit Review</h1>
        <p className="text-gray-600">
          Review the manuscript and provide your evaluation.
        </p>
      </div>

      {/* Article Info */}
      <Card className="mb-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <HiDocumentText className="h-6 w-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-blue-600 mb-1">
              {assignment.article.journal?.name}
            </p>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {assignment.article.title}
            </h2>
            <p className="text-gray-600 text-sm mb-3">
              {assignment.article.abstract}
            </p>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                <HiDownload className="h-4 w-4 mr-1" />
                Download Manuscript
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Review Guidelines */}
      <Alert variant="info" className="mb-6">
        <p className="font-medium">Review Guidelines</p>
        <ul className="text-sm mt-2 space-y-1 list-disc list-inside">
          <li>Provide constructive and objective feedback</li>
          <li>Be specific about strengths and weaknesses</li>
          <li>Suggest improvements where applicable</li>
          <li>Maintain confidentiality of the manuscript</li>
        </ul>
      </Alert>

      {/* Review Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShowSubmitConfirm(true);
        }}
      >
        {/* Scores */}
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Evaluation Scores
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Quality *"
              name="qualityScore"
              value={reviewData.qualityScore}
              onChange={handleChange}
              options={scores}
              helperText="Overall quality of the research"
            />
            <Select
              label="Originality *"
              name="originalityScore"
              value={reviewData.originalityScore}
              onChange={handleChange}
              options={scores}
              helperText="Novelty and contribution to the field"
            />
            <Select
              label="Clarity *"
              name="clarityScore"
              value={reviewData.clarityScore}
              onChange={handleChange}
              options={scores}
              helperText="Quality of writing and presentation"
            />
            <Select
              label="Significance *"
              name="significanceScore"
              value={reviewData.significanceScore}
              onChange={handleChange}
              options={scores}
              helperText="Impact and importance of findings"
            />
          </div>
        </Card>

        {/* Recommendation */}
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recommendation
          </h3>
          <Select
            label="Your Recommendation *"
            name="recommendation"
            value={reviewData.recommendation}
            onChange={handleChange}
            options={recommendations}
          />
        </Card>

        {/* Comments */}
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments</h3>

          <Textarea
            label="Comments to Author *"
            name="commentsToAuthor"
            value={reviewData.commentsToAuthor}
            onChange={handleChange}
            placeholder="Provide detailed feedback for the author(s). Include specific suggestions for improvement..."
            rows={8}
            helperText={`${reviewData.commentsToAuthor.length} characters (minimum 100)`}
          />

          <Textarea
            label="Confidential Comments to Editor"
            name="confidentialComments"
            value={reviewData.confidentialComments}
            onChange={handleChange}
            placeholder="Optional: Comments for the editor only (not shared with authors)..."
            rows={4}
            className="mt-4"
          />
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={handleSaveDraft}
            isLoading={isSaving}
          >
            <HiSave className="h-5 w-5 mr-2" />
            Save Draft
          </Button>

          <Button type="submit" variant="primary">
            <HiPaperAirplane className="h-5 w-5 mr-2" />
            Submit Review
          </Button>
        </div>
      </form>

      {/* Submit Confirmation Modal */}
      <ConfirmModal
        isOpen={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        onConfirm={handleSubmit}
        title="Submit Review"
        message="Are you sure you want to submit this review? Once submitted, you cannot make changes."
        confirmText="Submit Review"
        confirmVariant="primary"
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default SubmitReviewPage;
