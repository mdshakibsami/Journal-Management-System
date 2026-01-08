/**
 * Manage Articles Page
 * Editor/Admin view for managing article submissions
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  HiDocumentText,
  HiEye,
  HiUserGroup,
  HiCheckCircle,
  HiXCircle,
  HiFilter,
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
  Modal,
} from "../../components/common";
import { ROUTES, ARTICLE_STATUS } from "../../utils/constants";
import { formatDate, getStatusColor } from "../../utils/helpers";
// TODO: Uncomment when backend is ready
// import { getAllArticles, assignReviewer, updateArticleStatus } from '../../services/articleService';

/**
 * ManageArticlesPage Component
 */
const ManageArticlesPage = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [journalFilter, setJournalFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Reviewer assignment modal
  const [assignModal, setAssignModal] = useState({
    show: false,
    article: null,
  });
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);

  // Status filter options
  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: ARTICLE_STATUS.SUBMITTED, label: "Submitted" },
    { value: ARTICLE_STATUS.UNDER_REVIEW, label: "Under Review" },
    { value: ARTICLE_STATUS.REVISION_REQUIRED, label: "Revision Required" },
    { value: ARTICLE_STATUS.ACCEPTED, label: "Accepted" },
    { value: ARTICLE_STATUS.REJECTED, label: "Rejected" },
    { value: ARTICLE_STATUS.PUBLISHED, label: "Published" },
  ];

  // Mock journals
  const journals = [
    { value: "", label: "All Journals" },
    { value: "1", label: "Journal of Computer Science" },
    { value: "2", label: "Journal of Environmental Studies" },
    { value: "3", label: "Journal of Medical Sciences" },
  ];

  // Mock reviewers
  const availableReviewers = [
    {
      _id: "r1",
      name: "Dr. Sarah Johnson",
      email: "sarah.j@uni.edu",
      specialization: "AI/ML",
    },
    {
      _id: "r2",
      name: "Prof. Michael Chen",
      email: "m.chen@uni.edu",
      specialization: "Data Science",
    },
    {
      _id: "r3",
      name: "Dr. Emily Brown",
      email: "e.brown@uni.edu",
      specialization: "Healthcare",
    },
  ];

  // Fetch articles
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setIsLoading(true);

        // TODO: Replace with actual API call
        // const response = await getAllArticles({
        //   page: currentPage,
        //   search: searchQuery,
        //   status: statusFilter,
        //   journalId: journalFilter,
        // });
        // setArticles(response.data.articles);
        // setTotalPages(response.data.totalPages);

        // Mock data
        const mockArticles = [
          {
            _id: "1",
            title: "Machine Learning in Healthcare: A Comprehensive Study",
            author: { fullName: "Dr. John Smith", email: "john@uni.edu" },
            journal: { _id: "3", name: "Journal of Medical Sciences" },
            status: ARTICLE_STATUS.SUBMITTED,
            submittedAt: "2026-01-08",
            reviewers: [],
          },
          {
            _id: "2",
            title: "Sustainable Urban Development Strategies",
            author: { fullName: "Prof. Alice Wilson", email: "alice@uni.edu" },
            journal: { _id: "2", name: "Journal of Environmental Studies" },
            status: ARTICLE_STATUS.UNDER_REVIEW,
            submittedAt: "2026-01-01",
            reviewers: [
              { name: "Dr. Sarah Johnson", status: "pending" },
              { name: "Prof. Michael Chen", status: "completed" },
            ],
          },
          {
            _id: "3",
            title: "Quantum Computing Algorithms Review",
            author: { fullName: "Dr. Bob Anderson", email: "bob@uni.edu" },
            journal: { _id: "1", name: "Journal of Computer Science" },
            status: ARTICLE_STATUS.REVISION_REQUIRED,
            submittedAt: "2025-12-15",
            reviewers: [{ name: "Dr. Emily Brown", status: "completed" }],
          },
          {
            _id: "4",
            title: "Deep Learning for Natural Language Processing",
            author: { fullName: "Dr. Carol Davis", email: "carol@uni.edu" },
            journal: { _id: "1", name: "Journal of Computer Science" },
            status: ARTICLE_STATUS.ACCEPTED,
            submittedAt: "2025-11-20",
            reviewers: [
              { name: "Dr. Sarah Johnson", status: "completed" },
              { name: "Prof. Michael Chen", status: "completed" },
            ],
          },
        ];

        // Apply filters
        let filtered = mockArticles;
        if (searchQuery) {
          filtered = filtered.filter(
            (a) =>
              a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              a.author.fullName
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
          );
        }
        if (statusFilter) {
          filtered = filtered.filter((a) => a.status === statusFilter);
        }
        if (journalFilter) {
          filtered = filtered.filter((a) => a.journal._id === journalFilter);
        }

        setArticles(filtered);
        setTotalPages(1);
      } catch (error) {
        console.error("Error fetching articles:", error);
        toast.error("Failed to load articles");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [currentPage, searchQuery, statusFilter, journalFilter]);

  // Handle reviewer toggle
  const toggleReviewer = (reviewerId) => {
    setSelectedReviewers((prev) =>
      prev.includes(reviewerId)
        ? prev.filter((id) => id !== reviewerId)
        : [...prev, reviewerId]
    );
  };

  // Handle assign reviewers
  const handleAssignReviewers = async () => {
    if (selectedReviewers.length === 0) {
      toast.error("Please select at least one reviewer");
      return;
    }

    try {
      setIsAssigning(true);

      // TODO: Replace with actual API call
      // await assignReviewer(assignModal.article._id, { reviewerIds: selectedReviewers });

      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Reviewers assigned successfully");
      setAssignModal({ show: false, article: null });
      setSelectedReviewers([]);

      // Update local state
      setArticles((prev) =>
        prev.map((a) =>
          a._id === assignModal.article._id
            ? { ...a, status: ARTICLE_STATUS.UNDER_REVIEW }
            : a
        )
      );
    } catch (error) {
      console.error("Error assigning reviewers:", error);
      toast.error("Failed to assign reviewers");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Manage Articles
        </h1>
        <p className="text-gray-600">
          Review and manage article submissions, assign reviewers, and make
          editorial decisions.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold text-blue-600">
            {
              articles.filter((a) => a.status === ARTICLE_STATUS.SUBMITTED)
                .length
            }
          </p>
          <p className="text-sm text-gray-500">New Submissions</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-yellow-600">
            {
              articles.filter((a) => a.status === ARTICLE_STATUS.UNDER_REVIEW)
                .length
            }
          </p>
          <p className="text-sm text-gray-500">Under Review</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-orange-600">
            {
              articles.filter(
                (a) => a.status === ARTICLE_STATUS.REVISION_REQUIRED
              ).length
            }
          </p>
          <p className="text-sm text-gray-500">Pending Revision</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-green-600">
            {
              articles.filter((a) => a.status === ARTICLE_STATUS.ACCEPTED)
                .length
            }
          </p>
          <p className="text-sm text-gray-500">Accepted</p>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery("")}
            placeholder="Search by title or author..."
            className="flex-1"
          />
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
          >
            <HiFilter className="h-5 w-5 mr-2" />
            Filters
          </Button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
            <Select
              label="Status"
              options={statusOptions}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
            <Select
              label="Journal"
              options={journals}
              value={journalFilter}
              onChange={(e) => {
                setJournalFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        )}
      </Card>

      {/* Articles List */}
      {isLoading ? (
        <div className="py-12">
          <Spinner size="lg" />
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={HiDocumentText}
          title="No articles found"
          description="No articles match your current filters."
        />
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <Card
              key={article._id}
              className="hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={getStatusColor(article.status)}>
                      {article.status.replace(/-/g, " ")}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {article.journal?.name}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {article.title}
                  </h3>

                  <p className="text-sm text-gray-600 mb-3">
                    By {article.author?.fullName} • Submitted:{" "}
                    {formatDate(article.submittedAt)}
                  </p>

                  {/* Reviewers */}
                  {article.reviewers?.length > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <HiUserGroup className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-500">Reviewers:</span>
                      {article.reviewers.map((reviewer, index) => (
                        <Badge
                          key={index}
                          size="sm"
                          variant={
                            reviewer.status === "completed"
                              ? "success"
                              : "warning"
                          }
                        >
                          {reviewer.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <Link to={`${ROUTES.MANAGE_ARTICLES}/${article._id}`}>
                    <Button variant="outline" size="sm">
                      <HiEye className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </Link>

                  {article.status === ARTICLE_STATUS.SUBMITTED && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setAssignModal({ show: true, article });
                        setSelectedReviewers([]);
                      }}
                    >
                      <HiUserGroup className="h-4 w-4 mr-1" />
                      Assign Reviewers
                    </Button>
                  )}

                  {(article.status === ARTICLE_STATUS.UNDER_REVIEW ||
                    article.status === ARTICLE_STATUS.REVISION_REQUIRED) && (
                    <Link
                      to={`${ROUTES.MANAGE_ARTICLES}/${article._id}/decision`}
                    >
                      <Button variant="primary" size="sm">
                        Make Decision
                      </Button>
                    </Link>
                  )}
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

      {/* Assign Reviewers Modal */}
      <Modal
        isOpen={assignModal.show}
        onClose={() => setAssignModal({ show: false, article: null })}
        title="Assign Reviewers"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Select reviewers for "{assignModal.article?.title}"
          </p>

          <div className="space-y-2">
            {availableReviewers.map((reviewer) => (
              <label
                key={reviewer._id}
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  selectedReviewers.includes(reviewer._id)
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedReviewers.includes(reviewer._id)}
                  onChange={() => toggleReviewer(reviewer._id)}
                  className="sr-only"
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{reviewer.name}</p>
                  <p className="text-sm text-gray-500">
                    {reviewer.specialization} • {reviewer.email}
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedReviewers.includes(reviewer._id)
                      ? "border-blue-500 bg-blue-500"
                      : "border-gray-300"
                  }`}
                >
                  {selectedReviewers.includes(reviewer._id) && (
                    <HiCheckCircle className="h-4 w-4 text-white" />
                  )}
                </div>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button
              variant="outline"
              onClick={() => setAssignModal({ show: false, article: null })}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAssignReviewers}
              isLoading={isAssigning}
              disabled={selectedReviewers.length === 0}
            >
              Assign Selected ({selectedReviewers.length})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ManageArticlesPage;
