import { useState, useEffect } from "react";
import {
  FaBook,
  FaPlus,
  FaSpinner,
  FaCalendar,
  FaFileAlt,
  FaTimes,
  FaSearch,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { getAllIssues, createIssue } from "../../api/admin.api";

export default function Issues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Failed to fetch issues",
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
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill in all required fields",
      });
      return;
    }

    try {
      setSubmitting(true);
      const response = await createIssue(formData);

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Issue created successfully!",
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
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.message || "Failed to create issue",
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
            <FaBook className="text-2xl text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Journal Issues</h1>
          </div>
          <p className="text-gray-600">
            Create and manage journal issues and editions
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          <FaPlus />
          Create New Issue
        </button>
      </div>

      {/* Stats Footer */}
      {!loading && issues.length > 0 && (
        <div className="my-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 font-medium">Total Issues</p>
              <p className="text-3xl font-bold text-blue-600">
                {issues.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">
                Total Articles
              </p>
              <p className="text-3xl font-bold text-indigo-600">
                {issues.reduce(
                  (sum, issue) => sum + (issue.articles?.length || 0),
                  0
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium">Latest Issue</p>
              <p className="text-3xl font-bold text-purple-600">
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
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">
                Create New Issue
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateIssue} className="p-6 space-y-4">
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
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
          </div>
        </div>
      )}

      {/* Issues List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="text-4xl text-blue-600 animate-spin" />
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
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold mb-3">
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
                <button className="w-full px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition">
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
