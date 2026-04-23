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
import { getArticlesByIssue } from "../api/article.api";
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
            <h1 className="text-4xl md:text-5xl font-bold ibm-plex-sans">
              Volume {volume}, Issue {number}
            </h1>
          </div>
          {issueInfo && (
            <p className="text-xl text-green-100">
              Published in {issueInfo.year}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <>
            {/* Issue Info Card */}
            {issueInfo && (
              <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-32 h-44 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
                    <div className="text-center text-white">
                      <FaBook className="text-3xl mx-auto mb-2" />
                      <p className="text-sm font-bold">
                        Vol. {issueInfo.volume}
                      </p>
                      <p className="text-xs">Issue {issueInfo.number}</p>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900 mb-2">
                      Volume {issueInfo.volume}, Issue {issueInfo.number}
                    </h2>
                    <p className="text-gray-600 mb-4">Year: {issueInfo.year}</p>
                    {issueInfo.description && (
                      <p className="text-gray-700 mb-4">
                        {issueInfo.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                        <FaFileAlt />
                        {articles.length} Articles
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search articles by title, author, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Articles List */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold ibm-plex-sans text-gray-900">
                Table of Contents
              </h3>

              {filteredArticles.length > 0 ? (
                filteredArticles.map((article, index) => (
                  <div
                    key={article._id}
                    className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-green-700 font-bold">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold ibm-plex-sans text-gray-900 mb-2 hover:text-green-600 transition cursor-pointer">
                            {article.title}
                          </h4>

                          {/* Authors */}
                          <div className="flex flex-wrap items-center gap-2 text-gray-600 mb-3">
                            <FaUser className="text-gray-400" />
                            {article.authors?.map((author, i) => (
                              <span key={i}>
                                {author.name}
                                {author.affiliation && (
                                  <span className="text-gray-400 text-sm">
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
                                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                                >
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Abstract Toggle */}
                          <button
                            onClick={() => toggleAbstract(article._id)}
                            className="flex items-center gap-1 text-green-600 hover:text-green-700 font-medium text-sm mb-3"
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
                            <div className="bg-gray-50 p-4 rounded-lg mb-3">
                              <p className="text-gray-700 text-sm leading-relaxed">
                                {article.abstract}
                              </p>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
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
                                className="flex items-center gap-1 px-3 py-1.5 text-green-600 hover:bg-green-50 rounded-lg transition text-sm font-medium"
                              >
                                <FaEye />
                                View Details
                              </Link>
                              {article.manuscriptFile && (
                                <a
                                  href={`${ENV.BACKEND_URL}/${article.manuscriptFile}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-medium"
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
                  <FaFileAlt className="text-6xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">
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
