import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaFileAlt,
  FaSearch,
  FaCalendarAlt,
  FaUser,
  FaDownload,
  FaEye,
  FaSpinner,
  FaChevronDown,
  FaChevronUp,
  FaBook,
  FaQuoteLeft,
} from "react-icons/fa";
import { getLatestIssue, getFileUrl } from "../api/article.api";
import { ENV } from "../utils/env";

export default function CurrentIssue() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedAbstract, setExpandedAbstract] = useState(null);
  const [currentIssue, setCurrentIssue] = useState(null);

  useEffect(() => {
    const fetchLatestIssue = async () => {
      try {
        setLoading(true);
        const response = await getLatestIssue();
        const issueData = response.data.data;

        if (issueData) {
          setCurrentIssue({
            volume: issueData.volume,
            issue: issueData.number,
            year: issueData.year,
            description: issueData.description,
          });
          setArticles(issueData.articles || []);
        }
      } catch (err) {
        console.error("Failed to fetch latest issue:", err);
        setError("Failed to load the current issue. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestIssue();
  }, []);

  const filteredArticles = articles.filter(
    (article) =>
      article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.authors?.some((a) =>
        a.name?.toLowerCase().includes(searchTerm.toLowerCase()),
      ) ||
      article.keywords?.some((k) =>
        k?.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
  );

  const toggleAbstract = (id) => {
    setExpandedAbstract(expandedAbstract === id ? null : id);
  };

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
          className="absolute inset-0 bg-cover bg-bottom"
          style={{ backgroundImage: 'url("/latest-article.jpg")' }}
        />
        <div className="absolute inset-0 bg-navy opacity-95"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-12 md:py-16">
          <div className="flex items-center gap-3 mb-3 md:mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold ibm-plex-sans">
              Current Issue
            </h1>
          </div>
          {currentIssue && (
            <p className="text-base sm:text-lg md:text-xl libre-baskerville text-white/80">
              Volume {currentIssue.volume}, Issue {currentIssue.issue} •{" "}
              {currentIssue.year}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10 md:py-12">
        {error ? (
          <div className="bg-burgundy-soft border border-burgundy-line rounded-lg p-8 text-center">
            <p className="text-burgundy">{error}</p>
          </div>
        ) : !currentIssue ? (
          <div className="text-center py-12">
            <FaBook className="text-6xl text-muted/40 mx-auto mb-4" />
            <p className="text-muted text-lg">
              No current issue available yet
            </p>
          </div>
        ) : (
          <>
            {/* Issue Info Card */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-6 sm:mb-8">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Cover Image Placeholder */}
                <div className="w-28 h-40 sm:w-32 sm:h-44 bg-navy rounded-lg flex items-center justify-center shadow-none flex-shrink-0">
                  <div className="text-center text-white">
                    <FaBook className="text-3xl mx-auto mb-2" />
                    <p className="text-sm font-bold">
                      Vol. {currentIssue.volume}
                    </p>
                    <p className="text-xs">Issue {currentIssue.issue}</p>
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold ibm-plex-sans text-navy mb-2">
                    Latest Published Issue
                  </h2>
                  <p className="text-sm sm:text-base libre-baskerville text-muted mb-4">
                    Volume {currentIssue.volume}, Issue {currentIssue.issue} (
                    {currentIssue.year})
                  </p>

                  {/* Editorial Message */}
                  <div className="bg-navy-soft border-l-4 border-burgundy p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <FaQuoteLeft className="text-navy mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-sm sm:text-base text-ink italic">
                          {currentIssue.description ||
                            "We are pleased to present our latest issue featuring groundbreaking research in science and technology."}
                        </p>
                        <p className="text-muted text-xs sm:text-sm mt-2 font-medium">
                          — Editor-in-Chief
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-navy-soft text-navy rounded-full text-sm font-medium">
                      <FaFileAlt />
                      {articles.length} Articles
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-navy-soft text-navy rounded-full text-sm font-medium">
                      <FaCalendarAlt />
                      {currentIssue.year}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-6 sm:mb-8">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/70" />
                <input
                  type="text"
                  placeholder="Search articles by title, author, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-2.5 sm:py-3 border border-line rounded-lg focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>
            </div>

            {/* Articles List */}
            <div className="space-y-6">
              <h3 className="text-lg sm:text-xl font-bold ibm-plex-sans text-navy">
                Table of Contents
              </h3>

              {filteredArticles.length > 0 ? (
                filteredArticles.map((article, index) => (
                  <div
                    key={article._id}
                    className="border border-hairline bg-white rounded-lg shadow-none overflow-hidden hover:shadow-none transition"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-navy-soft rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-navy font-bold">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-base sm:text-lg font-semibold ibm-plex-sans text-navy mb-2 hover:text-burgundy transition cursor-pointer">
                            {article.title}
                          </h4>

                          {/* Authors */}
                          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base text-muted mb-3">
                            <FaUser className="text-muted/70" />
                            {article.authors?.map((author, i) => (
                              <span key={i}>
                                {author.name}
                                {author.affiliation && (
                                  <span className="text-muted/70 text-sm">
                                    {" "}
                                    ({author.affiliation})
                                  </span>
                                )}
                                {i < article.authors.length - 1 && ", "}
                              </span>
                            ))}
                          </div>

                          {/* Keywords */}
                          {article.keywords?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {article.keywords.map((keyword, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 bg-paper text-muted rounded text-xs"
                                >
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Abstract Toggle */}
                          <button
                            onClick={() => toggleAbstract(article._id)}
                            className="flex items-center gap-1 text-navy hover:text-navy font-medium text-sm mb-3"
                          >
                            {expandedAbstract === article._id ? (
                              <>
                                <FaChevronUp />
                                Hide Abstract
                              </>
                            ) : (
                              <>
                                <FaChevronDown />
                                Show Abstract
                              </>
                            )}
                          </button>

                          {/* Abstract */}
                          {expandedAbstract === article._id && (
                            <div className="bg-paper p-4 rounded-lg mb-3">
                              <p className="text-ink text-sm leading-relaxed">
                                {article.abstract}
                              </p>
                            </div>
                          )}

                          {/* Meta & Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                              {article.publishedDate && (
                                <span>
                                  Published:{" "}
                                  {new Date(
                                    article.publishedDate,
                                  ).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Link
                                to={`/archives/${currentIssue?.volume}/${currentIssue?.issue}/${article._id}`}
                                className="flex items-center gap-1 px-3 py-1.5 text-navy hover:bg-navy-soft rounded-lg transition text-sm font-medium"
                              >
                                <FaEye />
                                View Details
                              </Link>
                              {article.manuscriptFile && (
                                <a
                                  href={getFileUrl(article.manuscriptFile)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 bg-navy hover:bg-navy-hover text-white rounded-lg transition text-sm font-medium"
                                >
                                  <FaDownload />
                                  PDF
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <FaFileAlt className="text-6xl text-muted/40 mx-auto mb-4" />
                  <p className="text-muted text-lg">
                    {searchTerm
                      ? `No articles found matching "${searchTerm}"`
                      : "No articles published in this issue yet"}
                  </p>
                </div>
              )}
            </div>

            {/* Browse Archives Link */}
            <div className="mt-10 sm:mt-12 text-center">
              <Link
                to="/archives"
                className="inline-flex items-center gap-2 px-6 py-3 bg-navy hover:bg-navy-hover text-white rounded-lg font-medium transition"
              >
                <FaBook />
                Browse All Archives
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
