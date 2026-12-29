import { useState, useEffect } from "react";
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
        <FaSpinner className="text-4xl text-navy animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Hero Section */}
      <div className="relative text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("/cover-5.jpg")' }}
        />
        <div className="absolute inset-0 bg-navy opacity-95"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 md:py-16">
          <div className="flex items-center gap-3 mb-3 md:mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold ibm-plex-sans">
              Archives
            </h1>
          </div>
          <p className="text-base sm:text-lg md:text-xl libre-baskerville text-white/80">
            Browse previously published issues by year
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10 md:py-12">
        {error ? (
          <div className="bg-burgundy-soft border border-burgundy-line rounded-lg p-8 text-center">
            <p className="text-burgundy">{error}</p>
          </div>
        ) : (
          <>
            {/* Search and Stats */}
            <div className="border border-hairline bg-white rounded-lg  shadow-none p-5 sm:p-6 mb-6 sm:mb-8">
              {/* Stats Display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-5 sm:mb-6">
                <div className="bg-navy-soft rounded-lg p-3 sm:p-4 border border-hairline">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-navy rounded-full flex items-center justify-center flex-shrink-0">
                      <FaBook className="text-white text-sm sm:text-base" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-muted">
                        Total Issues
                      </p>
                      <p className="text-xl sm:text-2xl font-bold text-navy">
                        {totalIssues}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-navy-soft rounded-lg p-3 sm:p-4 border border-hairline">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-navy rounded-full flex items-center justify-center flex-shrink-0">
                      <FaCalendarAlt className="text-white text-sm sm:text-base" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-muted">
                        Total Years
                      </p>
                      <p className="text-xl sm:text-2xl font-bold text-navy">
                        {totalYears}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex flex-col  md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-navy" />
                  <input
                    type="text"
                    placeholder="Search by year...."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 border border-hairline rounded-lg bg-paper focus:bg-white focus:ring-2 focus:ring-navy/20 focus:border-transparent shadow-none"
                  />
                </div>
              </div>
            </div>

            {/* Archives List */}
            <div className="space-y-4">
              {filteredArchives.length > 0 ? (
                filteredArchives.map(([year, issues]) => (
                  <div
                    key={year}
                    className="border border-hairline bg-white rounded-lg shadow-none overflow-hidden"
                  >
                    {/* Year Header */}
                    <button
                      onClick={() => toggleYear(year)}
                      className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-paper transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-navy-soft rounded-full flex items-center justify-center">
                          <FaCalendarAlt className="text-navy text-lg sm:text-xl" />
                        </div>
                        <div className="text-left">
                          <h2 className="text-xl sm:text-2xl font-bold ibm-plex-sans text-navy">
                            {year}
                          </h2>
                          <p className="text-sm sm:text-base text-muted">
                            {issues.length} issue{issues.length > 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      {expandedYear === year ? (
                        <FaChevronDown className="text-muted/70 text-lg sm:text-xl" />
                      ) : (
                        <FaChevronRight className="text-muted/70 text-lg sm:text-xl" />
                      )}
                    </button>

                    {/* Issues */}
                    {expandedYear === year && (
                      <div className="border-t border-hairline divide-y divide-hairline">
                        {issues.map((issue) => (
                          <div
                            key={issue._id}
                            className="p-4 sm:p-6 hover:bg-paper transition"
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                              <div className="flex items-start gap-4">
                                <div className="w-14 h-18 sm:w-16 sm:h-20 bg-navy rounded-lg flex items-center justify-center shadow-none">
                                  <FaBook className="text-white text-xl sm:text-2xl" />
                                </div>
                                <div>
                                  <h3 className="text-base sm:text-lg font-semibold ibm-plex-sans text-navy">
                                    Volume {issue.volume}, Issue {issue.number}
                                  </h3>
                                  <p className="text-sm sm:text-base text-muted">
                                    {issue.year}
                                  </p>
                                  {issue.description && (
                                    <p className="text-xs sm:text-sm text-muted mt-1">
                                      {issue.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-3">
                                <Link
                                  to={`/archives/${issue.volume}/${issue.number}`}
                                  className="flex items-center gap-2 px-4 py-2 bg-navy hover:bg-navy-hover text-white rounded-lg transition font-medium text-sm sm:text-base"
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
                  <FaBook className="text-6xl text-muted/40 mx-auto mb-4" />
                  <p className="text-muted text-lg">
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
