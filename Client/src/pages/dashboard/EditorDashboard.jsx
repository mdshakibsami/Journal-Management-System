/**
 * Editor Dashboard
 * Dashboard view for editors showing article management and workflow
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiDocumentText,
  HiUserGroup,
  HiClipboardCheck,
  HiClock,
  HiEye,
} from "react-icons/hi";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
} from "../../components/common";
import { ROUTES, ARTICLE_STATUS_LABELS } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getAllArticlesForEditor } from '../../services/articleService';

/**
 * Stat Card Component
 */
const StatCard = ({ icon: Icon, label, value, color, link }) => (
  <Link to={link || "#"}>
    <Card className="flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </Card>
  </Link>
);

/**
 * EditorDashboard Component
 */
const EditorDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    newSubmissions: 0,
    underReview: 0,
    pendingDecision: 0,
    published: 0,
  });

  // Fetch articles for editor
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call when backend is ready
        // const response = await getAllArticlesForEditor({ limit: 5, status: 'submitted' });
        // setArticles(response.data.articles);

        // Mock data for development
        const mockArticles = [
          {
            _id: "1",
            title: "Advances in Quantum Computing: A Survey",
            status: "submitted",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            author: { name: "Dr. John Smith" },
            journal: { name: "Journal of Computer Science" },
          },
          {
            _id: "2",
            title: "Climate Change Impact on Agricultural Systems",
            status: "under_review",
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            author: { name: "Prof. Sarah Johnson" },
            journal: { name: "Journal of Environmental Studies" },
            reviewers: 2,
            reviewsCompleted: 1,
          },
          {
            _id: "3",
            title: "Novel Approaches to Drug Discovery",
            status: "revision_required",
            createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
            author: { name: "Dr. Michael Chen" },
            journal: { name: "Journal of Medical Sciences" },
          },
        ];

        setArticles(mockArticles);
        setStats({
          newSubmissions: 5,
          underReview: 12,
          pendingDecision: 3,
          published: 45,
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
          label="New Submissions"
          value={stats.newSubmissions}
          color="bg-blue-500"
          link={`${ROUTES.MANAGE_ARTICLES}?status=submitted`}
        />
        <StatCard
          icon={HiUserGroup}
          label="Under Review"
          value={stats.underReview}
          color="bg-yellow-500"
          link={`${ROUTES.MANAGE_ARTICLES}?status=under_review`}
        />
        <StatCard
          icon={HiClipboardCheck}
          label="Pending Decision"
          value={stats.pendingDecision}
          color="bg-orange-500"
          link={`${ROUTES.MANAGE_ARTICLES}?status=pending_decision`}
        />
        <StatCard
          icon={HiClock}
          label="Published"
          value={stats.published}
          color="bg-green-500"
          link={`${ROUTES.MANAGE_ARTICLES}?status=published`}
        />
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <div className="flex flex-wrap gap-3">
          <Link to={ROUTES.MANAGE_ARTICLES}>
            <Button variant="primary">
              <HiDocumentText className="h-5 w-5 mr-2" />
              Manage Articles
            </Button>
          </Link>
          <Link to={ROUTES.SUBMIT_ARTICLE}>
            <Button variant="outline">Submit Article</Button>
          </Link>
        </div>
      </Card>

      {/* Articles Requiring Attention */}
      <Card
        title="Articles Requiring Attention"
        headerAction={
          <Link to={ROUTES.MANAGE_ARTICLES}>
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
            title="All caught up!"
            description="There are no articles requiring your attention at the moment."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                    Article
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                    Author
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                    Submitted
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {articles.map((article) => (
                  <tr key={article._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="max-w-xs">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {article.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {article.journal?.name}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-700">
                        {article.author?.name}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          article.status === "submitted"
                            ? "primary"
                            : article.status === "under_review"
                            ? "warning"
                            : article.status === "revision_required"
                            ? "info"
                            : "default"
                        }
                        size="sm"
                        rounded
                      >
                        {ARTICLE_STATUS_LABELS[article.status] ||
                          article.status}
                      </Badge>
                      {article.reviewers && (
                        <p className="text-xs text-gray-400 mt-1">
                          {article.reviewsCompleted}/{article.reviewers} reviews
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-500">
                        {formatDate(article.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`${ROUTES.MANAGE_ARTICLES}/${article._id}`}>
                        <Button variant="ghost" size="sm">
                          <HiEye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Editor Guidelines */}
      <Card title="Editor Guidelines">
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Review new submissions promptly and assign appropriate reviewers.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Monitor review progress and send reminders for overdue reviews.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Make fair and timely decisions based on reviewer feedback.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 mt-1">•</span>
            Communicate decisions clearly to authors with constructive guidance.
          </li>
        </ul>
      </Card>
    </div>
  );
};

export default EditorDashboard;
