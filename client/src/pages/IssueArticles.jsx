import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaFileAlt,
  FaSearch,
  FaUser,
  FaDownload,
  FaEye,
  FaSpinner,
  FaChevronDown,
  FaChevronUp,
  FaBook,
} from "react-icons/fa";
import { getArticlesByIssue, getFileUrl } from "../api/article.api";
import { ENV } from "../utils/env";

export default function IssueArticles() {
  const { volume, number } = useParams();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedAbstract, setExpandedAbstract] = useState(null);
  const [issueInfo, setIssueInfo] = useState(null);

  useEffect(() => {
    const fetchIssueArticles = async () => {
      try {
        setLoading(true);
        const response = await getArticlesByIssue(volume, number);
        const issueData = response.data.data;

        if (issueData) {
          setIssueInfo({
            volume: issueData.volume,
            number: issueData.number,
            year: issueData.year,
            description: issueData.description,
          });
          setArticles(issueData.articles || []);
        }
      } catch (err) {
        console.error("Failed to fetch issue articles:", err);
        setError("Failed to load issue articles. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchIssueArticles();
  }, [volume, number]);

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
      <div className="bg-navy text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <FaBook className="text-4xl" />
            <h1 className="text-2xl sm:text-3xl font-semibold font-serif">
              Volume {volume}, Issue {number}
            </h1>
          </div>
          {issueInfo && (
            <p className="text-xl text-white/80">
              Published in {issueInfo.year}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {error ? (
          <div className="bg-burgundy-soft border border-burgundy-line rounded-lg p-5 sm:p-6 text-center">
            <p className="text-burgundy">{error}</p>
          </div>
        ) : (
          <>
            {/* Issue Info Card */}
            {issueInfo && (
              <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-32 h-44 bg-navy rounded-lg flex items-center justify-center shadow-none flex-shrink-0">
                    <div className="text-center text-white">
                      <FaBook className="text-3xl mx-auto mb-2" />
                      <p className="text-sm font-semibold">
                        Vol. {issueInfo.volume}
                      </p>
                      <p className="text-xs">Issue {issueInfo.number}</p>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-semibold font-serif text-navy mb-2">
                      Volume {issueInfo.volume}, Issue {issueInfo.number}
                    </h2>
                    <p className="text-muted mb-4">Year: {issueInfo.year}</p>
                    {issueInfo.description && (
                      <p className="text-ink mb-4">
                        {issueInfo.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-navy-soft text-navy rounded-full text-sm font-medium">
                        <FaFileAlt />
                        {articles.length} Articles
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6 mb-8">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/70" />
                <input
                  type="text"
                  placeholder="Search articles by title, author, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-line rounded-md focus:ring-2 focus:ring-navy/20 focus:border-transparent"
                />
              </div>
            </div>

            {/* Articles List */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold font-serif text-navy">
                Table of Contents
              </h3>

              {filteredArticles.length > 0 ? (
                filteredArticles.map((article, index) => (
                  <div
                    key={article._id}
                    className="border border-hairline bg-white rounded-lg shadow-none overflow-hidden hover:shadow-none transition"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-navy-soft rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-navy font-semibold">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold font-serif text-navy mb-2 hover:text-burgundy transition cursor-pointer">
                            {article.title}
                          </h4>

                          {/* Authors */}
                          <div className="flex flex-wrap items-center gap-2 text-muted mb-3">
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

                          {/* Actions */}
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
                            <div className="flex gap-2">
                              <Link
                                to={`/archives/${volume}/${number}/${article._id}`}
                                className="flex items-center gap-1 px-3 py-1.5 text-navy hover:bg-navy-soft rounded-md transition text-sm font-medium"
                              >
                                <FaEye />
                                View Details
                              </Link>
                              {article.manuscriptFile && (
                                <a
                                  href={getFileUrl(article.manuscriptFile)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 bg-navy hover:bg-navy-hover text-white rounded-md transition text-sm font-medium"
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
          </>
        )}
      </div>
    </div>
  );
}
