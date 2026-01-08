/**
 * Author Dashboard
 * Dashboard view for authors showing their submissions and statistics
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiDocumentText,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiPlusCircle,
} from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
} from "../../components/common";
import {
  ROUTES,
  ARTICLE_STATUS_LABELS,
  ARTICLE_STATUS_COLORS,
} from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getMyArticles } from '../../services/articleService';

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
 * AuthorDashboard Component
 */
const AuthorDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
  });

  // Fetch author's articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call when backend is ready
        // const response = await getMyArticles({ limit: 5 });
        // setArticles(response.data.articles);

        // Mock data for development
        const mockArticles = [
          {
            _id: "1",
            title: "Sample Article on Machine Learning Applications",
            status: "under_review",
            createdAt: new Date().toISOString(),
            journal: { name: "Journal of Computer Science" },
          },
          {
            _id: "2",
            title: "Research on Sustainable Energy Solutions",
            status: "submitted",
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            journal: { name: "Journal of Environmental Studies" },
          },
        ];

        setArticles(mockArticles);
        setStats({
          total: 5,
          pending: 2,
          accepted: 2,
          rejected: 1,
        });
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, []);

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={HiDocumentText}
          label="Total Submissions"
          value={stats.total}
          color="bg-blue-500"
        />
        <StatCard
          icon={HiClock}
          label="Under Review"
          value={stats.pending}
          color="bg-yellow-500"
        />
        <StatCard
          icon={HiCheckCircle}
          label="Accepted"
          value={stats.accepted}
          color="bg-green-500"
        />
        <StatCard
          icon={HiXCircle}
          label="Rejected"
          value={stats.rejected}
          color="bg-red-500"
        />
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <div className="flex flex-wrap gap-3">
          <Link to={ROUTES.SUBMIT_ARTICLE}>
            <Button variant="primary">
              <HiPlusCircle className="h-5 w-5 mr-2" />
              Submit New Article
            </Button>
          </Link>
          <Link to={ROUTES.MY_SUBMISSIONS}>
            <Button variant="outline">View All Submissions</Button>
          </Link>
        </div>
      </Card>

      {/* Recent Submissions */}
      <Card
        title="Recent Submissions"
        headerAction={
          <Link to={ROUTES.MY_SUBMISSIONS}>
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
        ) : articles.length === 0 ? (
          <EmptyState
            title="No submissions yet"
            description="You haven't submitted any articles. Start by submitting your first paper."
            actionLabel="Submit Article"
            onAction={() => (window.location.href = ROUTES.SUBMIT_ARTICLE)}
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {articles.map((article) => (
              <div key={article._id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`${ROUTES.ARTICLES}/${article._id}`}
                      className="text-base font-medium text-gray-900 hover:text-blue-600 line-clamp-1"
                    >
                      {article.title}
                    </Link>
                    <p className="text-sm text-gray-500 mt-1">
                      {article.journal?.name} • Submitted{" "}
                      {formatDate(article.createdAt)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      article.status === "accepted"
                        ? "success"
                        : article.status === "rejected"
                        ? "danger"
                        : article.status === "published"
                        ? "purple"
                        : "warning"
                    }
                    rounded
                  >
                    {ARTICLE_STATUS_LABELS[article.status] || article.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Tips for Authors */}
      <Card title="Tips for Authors">
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Ensure your manuscript follows the journal's formatting guidelines
            before submission.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Include all required documents: cover letter, manuscript, and
            supplementary materials.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Check your submission status regularly for updates from editors and
            reviewers.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Respond promptly to revision requests to expedite the publication
            process.
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default AuthorDashboard;
