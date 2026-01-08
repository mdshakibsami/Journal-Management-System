/**
 * Review Assignments Page
 * Reviewer's list of assigned articles to review
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiClipboardList,
  HiClock,
  HiEye,
  HiCheckCircle,
  HiExclamation,
} from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
  Select,
  Pagination,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getMyReviewAssignments } from '../../services/articleService';

/**
 * ReviewAssignmentsPage Component
 */
const ReviewAssignmentsPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Status filter options
  const statusOptions = [
    { value: "", label: "All Assignments" },
    { value: "pending", label: "Pending" },
    { value: "in-progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "declined", label: "Declined" },
  ];

  // Get status badge variant
  const getStatusVariant = (status) => {
    switch (status) {
      case "completed":
        return "success";
      case "pending":
        return "warning";
      case "in-progress":
        return "primary";
      case "declined":
        return "danger";
      case "overdue":
        return "danger";
      default:
        return "default";
    }
  };

  // Check if deadline is approaching
  const isDeadlineApproaching = (deadline) => {
    const daysUntilDeadline = Math.ceil(
      (new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilDeadline <= 3 && daysUntilDeadline > 0;
  };

  // Check if deadline passed
  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date();
  };

  // Fetch assignments
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setIsLoading(true);

        // TODO: Replace with actual API call
        // const response = await getMyReviewAssignments({
        //   page: currentPage,
        //   status: statusFilter,
        // });
        // setAssignments(response.data.assignments);
        // setTotalPages(response.data.totalPages);

        // Mock data
        const mockAssignments = [
          {
            _id: "1",
            article: {
              _id: "a1",
              title:
                "Machine Learning in Healthcare: Opportunities and Challenges",
              abstract:
                "This paper explores the application of machine learning techniques in healthcare settings...",
              journal: { name: "Journal of Medical Sciences" },
            },
            status: "pending",
            assignedAt: "2026-01-08",
            deadline: "2026-01-22",
          },
          {
            _id: "2",
            article: {
              _id: "a2",
              title: "Sustainable Urban Development Strategies",
              abstract:
                "An analysis of sustainable development approaches in urban environments...",
              journal: { name: "Journal of Environmental Studies" },
            },
            status: "in-progress",
            assignedAt: "2026-01-01",
            deadline: "2026-01-15",
          },
          {
            _id: "3",
            article: {
              _id: "a3",
              title: "Quantum Computing Algorithms: A Review",
              abstract:
                "A comprehensive review of quantum computing algorithms and their applications...",
              journal: { name: "Journal of Computer Science" },
            },
            status: "completed",
            assignedAt: "2025-12-01",
            deadline: "2025-12-15",
            completedAt: "2025-12-14",
          },
          {
            _id: "4",
            article: {
              _id: "a4",
              title: "Social Media Impact on Youth Mental Health",
              abstract:
                "A study examining the effects of social media usage on adolescent mental health...",
              journal: { name: "Journal of Social Sciences" },
            },
            status: "pending",
            assignedAt: "2026-01-05",
            deadline: "2026-01-12",
          },
        ];

        // Apply filters
        let filtered = mockAssignments;
        if (statusFilter) {
          filtered = filtered.filter((a) => a.status === statusFilter);
        }

        setAssignments(filtered);
        setTotalPages(1);
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignments();
  }, [currentPage, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Review Assignments
        </h1>
        <p className="text-gray-600">
          Manage your peer review assignments and submit reviews.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold text-yellow-600">
            {assignments.filter((a) => a.status === "pending").length}
          </p>
          <p className="text-sm text-gray-500">Pending</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-blue-600">
            {assignments.filter((a) => a.status === "in-progress").length}
          </p>
          <p className="text-sm text-gray-500">In Progress</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-green-600">
            {assignments.filter((a) => a.status === "completed").length}
          </p>
          <p className="text-sm text-gray-500">Completed</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-red-600">
            {
              assignments.filter(
                (a) => isOverdue(a.deadline) && a.status !== "completed"
              ).length
            }
          </p>
          <p className="text-sm text-gray-500">Overdue</p>
        </Card>
      </div>

      {/* Filter */}
      <Card className="mb-6">
        <div className="flex items-center gap-4">
          <Select
            label="Filter by Status"
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-48"
          />
        </div>
      </Card>

      {/* Assignments List */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={HiClipboardList}
          title="No assignments found"
          description={
            statusFilter
              ? "No assignments match your selected filter."
              : "You don't have any review assignments at the moment."
          }
        />
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <Card
              key={assignment._id}
              className={`hover:shadow-md transition-shadow ${
                isOverdue(assignment.deadline) &&
                assignment.status !== "completed"
                  ? "border-l-4 border-l-red-500"
                  : isDeadlineApproaching(assignment.deadline) &&
                    assignment.status !== "completed"
                  ? "border-l-4 border-l-yellow-500"
                  : ""
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={getStatusVariant(assignment.status)}>
                      {assignment.status.replace(/-/g, " ")}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {assignment.article.journal?.name}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {assignment.article.title}
                  </h3>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                    {assignment.article.abstract}
                  </p>

                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-500">
                      Assigned: {formatDate(assignment.assignedAt)}
                    </span>
                    <span
                      className={`flex items-center gap-1 ${
                        isOverdue(assignment.deadline) &&
                        assignment.status !== "completed"
                          ? "text-red-600 font-medium"
                          : isDeadlineApproaching(assignment.deadline) &&
                            assignment.status !== "completed"
                          ? "text-yellow-600 font-medium"
                          : "text-gray-500"
                      }`}
                    >
                      <HiClock className="h-4 w-4" />
                      Due: {formatDate(assignment.deadline)}
                      {isOverdue(assignment.deadline) &&
                        assignment.status !== "completed" && (
                          <HiExclamation className="h-4 w-4 ml-1" />
                        )}
                    </span>
                    {assignment.completedAt && (
                      <span className="text-green-600 flex items-center gap-1">
                        <HiCheckCircle className="h-4 w-4" />
                        Completed: {formatDate(assignment.completedAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {assignment.status === "completed" ? (
                    <Link to={`${ROUTES.REVIEW_ASSIGNMENTS}/${assignment._id}`}>
                      <Button variant="outline" size="sm">
                        <HiEye className="h-4 w-4 mr-1" />
                        View Review
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link
                        to={`${ROUTES.REVIEW_ASSIGNMENTS}/${assignment._id}`}
                      >
                        <Button variant="primary" size="sm">
                          {assignment.status === "pending"
                            ? "Start Review"
                            : "Continue Review"}
                        </Button>
                      </Link>
                      <Link
                        to={`${ROUTES.REVIEW_ASSIGNMENTS}/${assignment._id}/article`}
                      >
                        <Button variant="outline" size="sm">
                          <HiEye className="h-4 w-4 mr-1" />
                          View Article
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && assignments.length > 0 && totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default ReviewAssignmentsPage;
