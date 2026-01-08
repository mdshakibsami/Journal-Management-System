/**
 * Reviewer Dashboard
 * Dashboard view for reviewers showing their review assignments
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiClipboardCheck,
  HiClock,
  HiCheckCircle,
  HiExclamation,
} from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
} from "../../components/common";
import { ROUTES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getAssignedArticles } from '../../services/articleService';

/**
 * Stat Card Component
 */
const StatCard = ({ icon: Icon, label, value, color }) => (
  <Card className="flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </Card>
);

/**
 * ReviewerDashboard Component
 */
const ReviewerDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    overdue: 0,
  });

  // Fetch reviewer's assignments
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call when backend is ready
        // const response = await getAssignedArticles({ limit: 5 });
        // setAssignments(response.data.assignments);

        // Mock data for development
        const mockAssignments = [
          {
            _id: "1",
            article: {
              _id: "a1",
              title: "Machine Learning in Healthcare: A Comprehensive Review",
              abstract:
                "This paper reviews the current state of machine learning applications in healthcare...",
            },
            dueDate: new Date(Date.now() + 86400000 * 7).toISOString(),
            status: "pending",
            assignedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            _id: "2",
            article: {
              _id: "a2",
              title: "Sustainable Computing: Challenges and Opportunities",
              abstract:
                "As computing becomes ubiquitous, the environmental impact...",
            },
            dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
            status: "pending",
            assignedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
          },
        ];

        setAssignments(mockAssignments);
        setStats({
          total: 15,
          pending: 2,
          completed: 12,
          overdue: 1,
        });
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  // Calculate days until deadline
  const getDaysUntilDeadline = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={HiClipboardCheck}
          label="Total Reviews"
          value={stats.total}
          color="bg-blue-500"
        />
        <StatCard
          icon={HiClock}
          label="Pending"
          value={stats.pending}
          color="bg-yellow-500"
        />
        <StatCard
          icon={HiCheckCircle}
          label="Completed"
          value={stats.completed}
          color="bg-green-500"
        />
        <StatCard
          icon={HiExclamation}
          label="Overdue"
          value={stats.overdue}
          color="bg-red-500"
        />
      </div>

      {/* Pending Reviews */}
      <Card
        title="Pending Reviews"
        headerAction={
          <Link to={ROUTES.REVIEW_ASSIGNMENTS}>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </Link>
        }
      >
        {isLoading ? (
          <div className="py-8">
            <Spinner size="lg" />
          </div>
        ) : assignments.length === 0 ? (
          <EmptyState
            title="No pending reviews"
            description="You don't have any articles assigned for review at the moment."
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {assignments.map((assignment) => {
              const daysLeft = getDaysUntilDeadline(assignment.dueDate);
              const isUrgent = daysLeft <= 3;
              const isOverdue = daysLeft < 0;

              return (
                <div key={assignment._id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base font-medium text-gray-900 line-clamp-1">
                        {assignment.article.title}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {assignment.article.abstract}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        Assigned: {formatDate(assignment.assignedAt)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge
                        variant={
                          isOverdue ? "danger" : isUrgent ? "warning" : "info"
                        }
                        rounded
                      >
                        {isOverdue
                          ? `${Math.abs(daysLeft)} days overdue`
                          : `${daysLeft} days left`}
                      </Badge>
                      <Link
                        to={`${ROUTES.SUBMIT_REVIEW}/${assignment.article._id}`}
                      >
                        <Button variant="primary" size="sm">
                          Submit Review
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Review Guidelines */}
      <Card title="Review Guidelines">
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Provide constructive feedback that helps authors improve their work.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Evaluate the manuscript's originality, methodology, and contribution
            to the field.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Submit your reviews on time to help maintain the publication
            schedule.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Maintain confidentiality and avoid conflicts of interest.
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default ReviewerDashboard;
