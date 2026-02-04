import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaBook,
  FaCalendarAlt,
  FaFileAlt,
  FaChevronDown,
  FaChevronRight,
  FaSearch,
  FaSpinner,
} from "react-icons/fa";
import { getAllIssues } from "../api/article.api";

export default function Archives() {
  const [expandedYear, setExpandedYear] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [archives, setArchives] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        setLoading(true);
        const response = await getAllIssues();
        const { groupedByYear } = response.data.data;
        setArchives(groupedByYear || {});
        // Expand the latest year by default
        const years = Object.keys(groupedByYear || {}).sort((a, b) => b - a);
        if (years.length > 0) {
          setExpandedYear(years[0]);
        }
      } catch (err) {
        console.error("Failed to fetch issues:", err);
        setError("Failed to load archives. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, []);

  const toggleYear = (year) => {
    setExpandedYear(expandedYear === year ? null : year);
  };

  const filteredArchives = Object.entries(archives)
    .filter(([year]) => year.includes(searchTerm))
    .sort(([a], [b]) => b - a);

  const totalIssues = Object.values(archives).flat().length;
  const totalYears = Object.keys(archives).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <FaSpinner className="text-4xl text-green-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-700 to-green-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <FaBook className="text-4xl" />
            <h1 className="text-4xl md:text-5xl font-bold">Archives</h1>
          </div>
          <p className="text-xl text-green-100">
            Browse previously published issues by year and volume
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <>
            {/* Search and Stats */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-auto">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by year..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="text-gray-600">
                  <span className="font-medium">{totalIssues}</span> issues in{" "}
                  <span className="font-medium">{totalYears}</span> years
                </div>
              </div>
            </div>

            {/* Archives List */}
            <div className="space-y-4">
              {filteredArchives.length > 0 ? (
                filteredArchives.map(([year, issues]) => (
                  <div
                    key={year}
                    className="bg-white rounded-xl shadow-md overflow-hidden"
                  >
                    {/* Year Header */}
                    <button
                      onClick={() => toggleYear(year)}
                      className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <FaCalendarAlt className="text-green-600 text-xl" />
                        </div>
                        <div className="text-left">
                          <h2 className="text-2xl font-bold text-gray-900">
                            {year}
                          </h2>
                          <p className="text-gray-600">
                            {issues.length} issue{issues.length > 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      {expandedYear === year ? (
                        <FaChevronDown className="text-gray-400 text-xl" />
                      ) : (
                        <FaChevronRight className="text-gray-400 text-xl" />
                      )}
                    </button>

                    {/* Issues */}
                    {expandedYear === year && (
                      <div className="border-t border-gray-200 divide-y divide-gray-100">
                        {issues.map((issue) => (
                          <div
                            key={issue._id}
                            className="p-6 hover:bg-gray-50 transition"
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-md">
                                  <FaBook className="text-white text-2xl" />
                                </div>
                                <div>
                                  <h3 className="text-lg font-semibold text-gray-900">
                                    Volume {issue.volume}, Issue {issue.number}
                                  </h3>
                                  <p className="text-gray-600">{issue.year}</p>
                                  {issue.description && (
                                    <p className="text-sm text-gray-500 mt-1">
                                      {issue.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-3">
                                <Link
                                  to={`/archives/${issue.volume}/${issue.number}`}
                                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium"
                                >
                                  <FaFileAlt />
                                  View Articles
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <FaBook className="text-6xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">
                    {searchTerm
                      ? `No archives found for "${searchTerm}"`
                      : "No archives available yet"}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
