/**
 * My Submissions Page
 * Author's view of their submitted articles
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiPlus,
  HiEye,
  HiPencil,
  HiTrash,
  HiDocumentText,
  HiClock,
  HiCheckCircle,
  HiXCircle,
} from "react-icons/hi";
import toast from "react-hot-toast";
import {
  Card,
  Button,
  Badge,
  Spinner,
  EmptyState,
  SearchInput,
  Select,
  Pagination,
  ConfirmModal,
} from "../../components/common";
import { ROUTES, ARTICLE_STATUS } from "../../utils/constants";
import { formatDate, getStatusColor } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getMyArticles, deleteArticle } from '../../services/articleService';

/**
 * MySubmissionsPage Component
 */
const MySubmissionsPage = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    article: null,
  });

  // Status filter options
  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: ARTICLE_STATUS.DRAFT, label: "Draft" },
    { value: ARTICLE_STATUS.SUBMITTED, label: "Submitted" },
    { value: ARTICLE_STATUS.UNDER_REVIEW, label: "Under Review" },
    { value: ARTICLE_STATUS.REVISION_REQUIRED, label: "Revision Required" },
    { value: ARTICLE_STATUS.ACCEPTED, label: "Accepted" },
    { value: ARTICLE_STATUS.REJECTED, label: "Rejected" },
    { value: ARTICLE_STATUS.PUBLISHED, label: "Published" },
  ];

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case ARTICLE_STATUS.PUBLISHED:
      case ARTICLE_STATUS.ACCEPTED:
        return <HiCheckCircle className="h-5 w-5 text-green-500" />;
      case ARTICLE_STATUS.REJECTED:
        return <HiXCircle className="h-5 w-5 text-red-500" />;
      case ARTICLE_STATUS.UNDER_REVIEW:
        return <HiClock className="h-5 w-5 text-yellow-500" />;
      default:
        return <HiDocumentText className="h-5 w-5 text-gray-400" />;
    }
  };

  // Fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);
        // TODO: Replace with actual API call
        // const response = await getMyArticles({
        //   page: currentPage,
        //   search: searchQuery,
        //   status: statusFilter,
        // });
        // setArticles(response.data.articles);
        // setTotalPages(response.data.totalPages);

        // Mock data
        const mockArticles = [
          {
            _id: "1",
            title: "Machine Learning Applications in Medical Diagnosis",
            journal: { name: "Journal of Computer Science" },
            status: ARTICLE_STATUS.PUBLISHED,
            submittedAt: "2025-10-15",
            updatedAt: "2025-12-01",
          },
          {
            _id: "2",
            title: "Deep Learning for Image Recognition: A Survey",
            journal: { name: "Journal of Computer Science" },
            status: ARTICLE_STATUS.UNDER_REVIEW,
            submittedAt: "2025-12-20",
            updatedAt: "2025-12-25",
          },
          {
            _id: "3",
            title: "Environmental Impact of Urban Development",
            journal: { name: "Journal of Environmental Studies" },
            status: ARTICLE_STATUS.REVISION_REQUIRED,
            submittedAt: "2025-11-10",
            updatedAt: "2026-01-05",
            revisionDueDate: "2026-02-05",
          },
          {
            _id: "4",
            title: "Untitled Draft Article",
            journal: null,
            status: ARTICLE_STATUS.DRAFT,
            submittedAt: null,
            updatedAt: "2026-01-08",
          },
        ];

        // Apply filters
        let filtered = mockArticles;
        if (searchQuery) {
          filtered = filtered.filter((a) =>
            a.title.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        if (statusFilter) {
          filtered = filtered.filter((a) => a.status === statusFilter);
        }

        setArticles(filtered);
        setTotalPages(1);
      } catch (error) {
        console.error("Error fetching articles:", error);
        toast.error("Failed to load submissions");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [currentPage, searchQuery, statusFilter]);

  // Handle delete
  const handleDelete = async () => {
    try {
      // TODO: Replace with actual API call
      // await deleteArticle(deleteModal.article._id);

      setArticles((prev) =>
        prev.filter((a) => a._id !== deleteModal.article._id)
      );
      toast.success("Article deleted successfully");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete article");
    } finally {
      setDeleteModal({ show: false, article: null });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            My Submissions
          </h1>
          <p className="text-gray-600">
            Manage and track your article submissions.
          </p>
        </div>
        <Link to={ROUTES.SUBMIT_ARTICLE}>
          <Button variant="primary" className="mt-4 sm:mt-0">
            <HiPlus className="h-5 w-5 mr-2" />
            New Submission
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery("")}
            placeholder="Search by title..."
            className="flex-1"
          />
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="sm:w-48"
          />
        </div>
      </Card>

      {/* Submissions List */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={HiDocumentText}
          title="No submissions found"
          description={
            searchQuery || statusFilter
              ? "No submissions match your filters."
              : "You haven't submitted any articles yet."
          }
          action={
            !searchQuery &&
            !statusFilter && (
              <Link to={ROUTES.SUBMIT_ARTICLE}>
                <Button variant="primary">
                  <HiPlus className="h-5 w-5 mr-2" />
                  Submit Your First Article
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <Card
              key={article._id}
              className="hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(article.status)}
                </div>

                {/* Article Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {article.title || "Untitled Draft"}
                      </h3>
                      {article.journal && (
                        <p className="text-sm text-gray-600 mt-1">
                          {article.journal.name}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={getStatusColor(article.status)}
                      className="flex-shrink-0"
                    >
                      {article.status.replace(/-/g, " ")}
                    </Badge>
                  </div>

                  {/* Dates and Actions */}
                  <div className="flex flex-wrap items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {article.submittedAt ? (
                        <span>
                          Submitted: {formatDate(article.submittedAt)}
                        </span>
                      ) : (
                        <span>
                          Last edited: {formatDate(article.updatedAt)}
                        </span>
                      )}
                      {article.revisionDueDate && (
                        <span className="text-orange-600 font-medium">
                          Revision due: {formatDate(article.revisionDueDate)}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-2 sm:mt-0">
                      <Link to={`${ROUTES.MY_SUBMISSIONS}/${article._id}`}>
                        <Button variant="ghost" size="sm">
                          <HiEye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </Link>

                      {(article.status === ARTICLE_STATUS.DRAFT ||
                        article.status ===
                          ARTICLE_STATUS.REVISION_REQUIRED) && (
                        <Link
                          to={`${ROUTES.MY_SUBMISSIONS}/${article._id}/edit`}
                        >
                          <Button variant="ghost" size="sm">
                            <HiPencil className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                      )}

                      {article.status === ARTICLE_STATUS.DRAFT && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setDeleteModal({ show: true, article })
                          }
                          className="text-red-600 hover:text-red-700"
                        >
                          <HiTrash className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && articles.length > 0 && totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.show}
        onClose={() => setDeleteModal({ show: false, article: null })}
        onConfirm={handleDelete}
        title="Delete Draft"
        message={`Are you sure you want to delete "${
          deleteModal.article?.title || "this draft"
        }"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
      />
    </div>
  );
};

export default MySubmissionsPage;
