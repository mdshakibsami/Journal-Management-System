import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBook,
  FaCalendarAlt,
  FaFileAlt,
  FaChevronDown,
  FaChevronRight,
  FaDownload,
  FaSearch,
} from "react-icons/fa";

export default function Volumes() {
  const [expandedYear, setExpandedYear] = useState("2025");
  const [searchTerm, setSearchTerm] = useState("");

  // Sample data - replace with API call
  const archives = {
    2025: [
      {
        volume: 5,
        issue: 2,
        month: "December",
        year: 2025,
        articleCount: 12,
        coverImage: null,
      },
      {
        volume: 5,
        issue: 1,
        month: "June",
        year: 2025,
        articleCount: 10,
        coverImage: null,
      },
    ],
    2024: [
      {
        volume: 4,
        issue: 2,
        month: "December",
        year: 2024,
        articleCount: 15,
        coverImage: null,
      },
      {
        volume: 4,
        issue: 1,
        month: "June",
        year: 2024,
        articleCount: 11,
        coverImage: null,
      },
    ],
    2023: [
      {
        volume: 3,
        issue: 2,
        month: "December",
        year: 2023,
        articleCount: 14,
        coverImage: null,
      },
      {
        volume: 3,
        issue: 1,
        month: "June",
        year: 2023,
        articleCount: 9,
        coverImage: null,
      },
    ],
    2022: [
      {
        volume: 2,
        issue: 2,
        month: "December",
        year: 2022,
        articleCount: 8,
        coverImage: null,
      },
      {
        volume: 2,
        issue: 1,
        month: "June",
        year: 2022,
        articleCount: 7,
        coverImage: null,
      },
    ],
  };

  const toggleYear = (year) => {
    setExpandedYear(expandedYear === year ? null : year);
  };

  const filteredArchives = Object.entries(archives).filter(([year]) =>
    year.includes(searchTerm),
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-700 to-green-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Journal Archives
          </h1>
          <p className="text-xl text-green-100">
            Browse all previously published volumes and issues
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-64">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by year..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div className="text-gray-600">
              <span className="font-medium">
                {Object.values(archives).flat().length}
              </span>{" "}
              issues in{" "}
              <span className="font-medium">
                {Object.keys(archives).length}
              </span>{" "}
              years
            </div>
          </div>
        </div>

        {/* Archives List */}
        <div className="space-y-4">
          {filteredArchives.map(([year, issues]) => (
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
                    <h2 className="text-2xl font-bold text-gray-900">{year}</h2>
                    <p className="text-gray-600">
                      {issues.length} issue{issues.length > 1 ? "s" : ""} •{" "}
                      {issues.reduce((acc, i) => acc + i.articleCount, 0)}{" "}
                      articles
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
                  {issues.map((issue, index) => (
                    <div
                      key={index}
                      className="p-6 hover:bg-gray-50 transition"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-md">
                            <FaBook className="text-white text-2xl" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              Volume {issue.volume}, Issue {issue.issue}
                            </h3>
                            <p className="text-gray-600">
                              {issue.month} {issue.year}
                            </p>
                            <p className="text-sm text-gray-500">
                              {issue.articleCount} articles
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <Link
                            to={`/volumes/${issue.volume}/${issue.issue}`}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition font-medium"
                          >
                            <FaFileAlt />
                            View Contents
                          </Link>
                          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-lg transition font-medium">
                            <FaDownload />
                            Full Issue PDF
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredArchives.length === 0 && (
          <div className="text-center py-12">
            <FaBook className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              No archives found for "{searchTerm}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
