import { useState, useEffect } from "react";
import {
  FaBook,
  FaPlus,
  FaSpinner,
  FaCalendar,
  FaFileAlt,
  FaSearch,
} from "react-icons/fa";
import { getAllIssues, createIssue } from "../../api/admin.api";
import BaseModal from "../../components/Shared/BaseModal";
import AlertModal from "../../components/Shared/AlertModal";
import { useAlert } from "../../hooks/useModals";

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { alertState, showAlert, closeAlert } = useAlert();

  const [formData, setFormData] = useState({
    volume: "",
    number: "",
    year: new Date().getFullYear(),
    title: "",
    description: "",
    publishedDate: "",
  });

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await getAllIssues();
      setIssues(response.data?.data || response.data || []);
    } catch (error) {
      showAlert({
        type: "error",
        title: "Error",
        message: error.response?.data?.message || "Failed to fetch issues",
      });
    } finally {
      setLoading(false);
    }
  };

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
        message: error.response?.data?.message || "Failed to create issue",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredIssues = issues.filter(
    (issue) =>
      issue.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.volume?.toString().includes(searchQuery) ||
      issue.number?.toString().includes(searchQuery) ||
      issue.year?.toString().includes(searchQuery)
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <FaBook className="text-2xl text-green-600" />
            <h1 className="text-3xl font-bold ibm-plex-sans text-gray-900">Journal Issues</h1>
          </div>
          <p className="text-gray-600">
            Create and manage journal issues and editions
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          <FaPlus />
          Create New Issue
        </button>
      </div>

      {/* Stats Footer */}
      {!loading && issues.length > 0 && (
        <div className="my-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Issues</p>
              <p className="text-3xl font-bold text-green-600">
                {issues.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">
                Total Articles
              </p>
              <p className="text-3xl font-bold text-emerald-600">
                {issues.reduce(
                  (sum, issue) => sum + (issue.articles?.length || 0),
                  0
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Latest Issue</p>
              <p className="text-3xl font-bold text-teal-600">
                {Math.max(...issues.map((i) => i.year))}
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Search Bar */}
      <div className="mb-6 relative">
        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by title, volume, number, or year..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        />
      </div>

      {/* Create Issue Modal */}
      <BaseModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Issue"
        size="md"
      >
        <form onSubmit={handleCreateIssue} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Volume <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="volume"
              value={formData.volume}
              onChange={handleInputChange}
              placeholder="e.g., 1"
              required
              min="1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Number <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="number"
              value={formData.number}
              onChange={handleInputChange}
              placeholder="e.g., 1"
              required
              min="1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Year <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleInputChange}
              required
              min="2000"
              max={new Date().getFullYear() + 1}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Special Issue on AI"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the issue..."
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Published Date
            </label>
            <input
              type="date"
              name="publishedDate"
              value={formData.publishedDate}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Issue"
              )}
            </button>
          </div>
        </form>
      </BaseModal>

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
          <FaSpinner className="text-4xl text-green-600 animate-spin" />
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <FaBook className="text-5xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No Issues Found
          </h3>
          <p className="text-gray-500 mb-4">
            {searchQuery
              ? "No issues match your search criteria."
              : "No journal issues created yet. Click the button above to create one."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredIssues.map((issue) => (
            <div
              key={issue._id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold mb-3">
                    <FaBook className="w-3 h-3" />
                    Vol. {issue.volume}, No. {issue.number}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
                    {issue.title}
                  </h3>
                </div>
              </div>

              {issue.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {issue.description}
                </p>
              )}

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaCalendar className="text-gray-400 w-4 h-4" />
                  <span>{issue.year}</span>
                </div>
                {issue.publishedDate && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FaCalendar className="text-gray-400 w-4 h-4" />
                    <span>
                      Published:{" "}
                      {new Date(issue.publishedDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaFileAlt className="text-gray-400 w-4 h-4" />
                  <span>{issue.articles?.length || 0} articles</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button className="w-full px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg font-medium transition">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
