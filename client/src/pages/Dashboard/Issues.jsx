import { unwrapApiData, getApiErrorMessage } from "../../utils/apiResponse.js";
import { useCallback, useEffect, useState } from "react";
import {
  FaBook,
  FaPlus,
  FaSpinner,
  FaCalendar,
  FaFileAlt,
  FaSearch,
} from "react-icons/fa";
import { getAllIssues, createIssue } from "../../api/admin.api";
import IssueCreateModal from "../../components/Dashboard/Issues/IssueCreateModal";
import IssueDetailsModal from "../../components/Dashboard/Issues/IssueDetailsModal";
import AlertModal from "../../components/Shared/AlertModal";
import { useAlert } from "../../hooks/useModals";

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const { alertState, showAlert, closeAlert } = useAlert();

  const [formData, setFormData] = useState({
    volume: "",
    number: "",
    year: new Date().getFullYear(),
    title: "",
    description: "",
    publishedDate: "",
  });

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAllIssues();
      setIssues(unwrapApiData(response, []));
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: getApiErrorMessage(error, "Failed to fetch issues"),
      });
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "year" || name === "volume" || name === "number"
          ? value
            ? parseInt(value)
            : ""
          : value,
    }));
  };

  const handleCreateIssue = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !formData.volume ||
      !formData.number ||
      !formData.year ||
      !formData.title
    ) {
      showAlert({
        type: "warning",
        title: "Validation Error",
        message: "Please fill in all required fields",
      });
      return;
    }

    try {
      setSubmitting(true);
      await createIssue(formData);

      showAlert({
        type: "success",
        title: "Success",
        message: "Issue created successfully!",
      });

      // Reset form
      setFormData({
        volume: "",
        number: "",
        year: new Date().getFullYear(),
        title: "",
        description: "",
        publishedDate: "",
      });
      setShowCreateModal(false);

      // Refresh issues list
      await fetchIssues();
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: getApiErrorMessage(error, "Failed to create issue"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewDetails = (issue) => {
    setSelectedIssue(issue);
    setShowDetailsModal(true);
  };

  const getAuthorNames = (authors = []) => {
    if (!authors.length) return "Unknown Authors";
    return authors
      .map((author) => author?.userId?.name || author?.name)
      .filter(Boolean)
      .join(", ");
  };

  const filteredIssues = issues.filter((issue) =>
    issue.year?.toString().includes(searchQuery),
  );

  // Pagination
  const totalPages = Math.ceil(filteredIssues.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedIssues = filteredIssues.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handlePageChange = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <FaBook className="text-2xl text-navy" />
            <h1 className="text-2xl sm:text-3xl font-semibold font-serif text-navy">
              Journal Issues
            </h1>
          </div>
          <p className="text-muted">
            Create and manage journal issues and editions
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-navy hover:bg-navy-hover text-white px-6 py-3 rounded-md font-medium transition"
        >
          <FaPlus />
          Create New Issue
        </button>
      </div>

      {/* Stats Footer */}
      {!loading && issues.length > 0 && (
        <div className="my-8 bg-navy-soft rounded-lg p-5 sm:p-6 border border-hairline">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-muted font-medium">Total Issues</p>
              <p className="text-3xl font-semibold text-navy">
                {issues.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted font-medium">
                Total Articles
              </p>
              <p className="text-3xl font-semibold text-success">
                {issues.reduce(
                  (sum, issue) => sum + (issue.articles?.length || 0),
                  0,
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted font-medium">Latest Issue</p>
              <p className="text-3xl font-semibold text-success">
                {Math.max(...issues.map((i) => i.year))}
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Search Bar */}
      <div className="mb-6 relative">
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted/70" />
        <input
          type="text"
          placeholder="Search by year..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-line rounded-md focus:ring-2 focus:ring-navy/20  focus:border-transparent"
        />
      </div>

      {/* Create Issue Modal */}
      <IssueCreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        formData={formData}
        onInputChange={handleInputChange}
        onSubmit={handleCreateIssue}
        submitting={submitting}
      />

      <IssueDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        issue={selectedIssue}
        getAuthorNames={getAuthorNames}
      />

      <AlertModal
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
      />

      {/* Issues List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="text-4xl text-navy animate-spin" />
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="text-center py-12 bg-paper rounded-lg border-2 border-dashed border-line">
          <FaBook className="text-5xl text-muted/70 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-muted mb-2">
            No Issues Found
          </h3>
          <p className="text-muted mb-4">
            {searchQuery
              ? "No issues match your search criteria."
              : "No journal issues created yet. Click the button above to create one."}
          </p>
        </div>
      ) : (
        <>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedIssues.map((issue) => (
            <div
              key={issue._id}
              className="bg-white border border-hairline rounded-lg p-5 sm:p-6 hover:shadow-none transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-soft text-navy text-xs font-semibold mb-3">
                    <FaBook className="w-3 h-3" />
                    Vol. {issue.volume}, No. {issue.number}
                  </div>
                  <h3 className="text-lg font-semibold text-navy line-clamp-2">
                    {issue.title}
                  </h3>
                </div>
              </div>

              {issue.description && (
                <p className="text-sm text-muted mb-4 line-clamp-2">
                  {issue.description}
                </p>
              )}

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <FaCalendar className="text-muted/70 w-4 h-4" />
                  <span>{issue.year}</span>
                </div>
                {issue.publishedDate && (
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <FaCalendar className="text-muted/70 w-4 h-4" />
                    <span>
                      Published:{" "}
                      {new Date(issue.publishedDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted">
                  <FaFileAlt className="text-muted/70 w-4 h-4" />
                  <span>{issue.articles?.length || 0} articles</span>
                </div>
              </div>

              <div className="pt-4 border-t border-hairline">
                <button
                  onClick={() => handleViewDetails(issue)}
                  className="w-full px-4 py-2 text-navy hover:bg-navy-soft rounded-md font-medium transition"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8 py-8 border-t border-hairline">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 rounded-md border border-line text-ink hover:bg-paper disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Previous
            </button>
            <div className="flex gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 rounded-md transition ${
                      currentPage === page
                        ? "bg-navy text-white"
                        : "border border-line text-ink hover:bg-paper"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}
            </div>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 rounded-md border border-line text-ink hover:bg-paper disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next
            </button>
          </div>
        )}
        </>
      )}
    </div>
  );
}
