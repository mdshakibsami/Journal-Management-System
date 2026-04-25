import React, { useState, useEffect } from "react";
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
} from "react-icons/fa";

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedAbstract, setExpandedAbstract] = useState(null);
  const [currentIssue, setCurrentIssue] = useState({
    volume: 5,
    issue: 2,
    month: "December",
    year: 2025,
  });

  useEffect(() => {
    // Simulate API call - replace with actual API
    setTimeout(() => {
      setArticles([
        {
          id: 1,
          title: "Machine Learning Approaches for Climate Change Prediction",
          authors: [
            { name: "Dr. Ahmed Rahman", affiliation: "JKKNIU" },
            { name: "Prof. Sarah Khan", affiliation: "DU" },
          ],
          abstract:
            "This study presents novel machine learning approaches for predicting climate change patterns. Using a combination of deep learning and ensemble methods, we analyze historical climate data spanning 50 years to develop predictive models that can forecast temperature changes, precipitation patterns, and extreme weather events with high accuracy. Our results show that the proposed hybrid model outperforms traditional statistical methods by 23% in terms of prediction accuracy...",
          keywords: [
            "Machine Learning",
            "Climate Change",
            "Deep Learning",
            "Prediction",
          ],
          pages: "1-15",
          doi: "10.1234/jkkniu.2025.001",
          publishedDate: "2025-12-15",
        },
        {
          id: 2,
          title:
            "Sustainable Agriculture Practices in Bangladesh: A Comprehensive Study",
          authors: [{ name: "Dr. Fatima Begum", affiliation: "JKKNIU" }],
          abstract:
            "This research investigates the adoption and impact of sustainable agriculture practices among farmers in Bangladesh. Through extensive field surveys and data analysis, we examine the economic viability, environmental benefits, and social acceptance of various sustainable farming techniques including organic farming, integrated pest management, and water conservation methods...",
          keywords: [
            "Sustainable Agriculture",
            "Bangladesh",
            "Organic Farming",
            "Environmental Impact",
          ],
          pages: "16-32",
          doi: "10.1234/jkkniu.2025.002",
          publishedDate: "2025-12-15",
        },
        {
          id: 3,
          title: "Quantum Computing Applications in Cryptography",
          authors: [
            { name: "Dr. Kamal Hossain", affiliation: "JKKNIU" },
            { name: "Dr. James Wilson", affiliation: "MIT" },
          ],
          abstract:
            "The emergence of quantum computing poses both challenges and opportunities for modern cryptography. This paper explores the potential applications of quantum computing in developing next-generation cryptographic protocols while addressing the vulnerabilities of current encryption methods against quantum attacks...",
          keywords: [
            "Quantum Computing",
            "Cryptography",
            "Security",
            "Encryption",
          ],
          pages: "33-48",
          doi: "10.1234/jkkniu.2025.003",
          publishedDate: "2025-12-15",
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.authors.some((a) =>
        a.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ) ||
      article.keywords.some((k) =>
        k.toLowerCase().includes(searchTerm.toLowerCase()),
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
          <h1 className="text-4xl md:text-5xl font-bold ibm-plex-sans mb-4">
            Current Issue
          </h1>
          <p className="text-xl text-green-100">
            Volume {currentIssue.volume}, Issue {currentIssue.issue} •{" "}
            {currentIssue.month} {currentIssue.year}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Issue Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Cover Image Placeholder */}
            <div className="w-32 h-44 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center shadow-lg flex-shrink-0">
              <div className="text-center text-white">
                <FaBook className="text-3xl mx-auto mb-2" />
                <p className="text-sm font-bold">Vol. {currentIssue.volume}</p>
                <p className="text-xs">Issue {currentIssue.issue}</p>
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold ibm-plex-sans text-gray-900 mb-2">
                Latest Published Issue
              </h2>
              <p className="text-gray-600 mb-4">
                Volume {currentIssue.volume}, Issue {currentIssue.issue} (
                {currentIssue.month} {currentIssue.year})
              </p>
              <p className="text-gray-700 mb-4">
                This issue features {articles.length} articles covering topics
                in machine learning, sustainable agriculture, quantum computing,
                and more.
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  <FaFileAlt />
                  {articles.length} Articles
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  <FaCalendarAlt />
                  Published: {currentIssue.month} {currentIssue.year}
                </span>
              </div>
            </div>
          </div>
        </div>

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

          {filteredArticles.map((article, index) => (
            <div
              key={article.id}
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
                    <h4 className="text-lg font-semibold text-gray-900 mb-2 hover:text-green-600 transition cursor-pointer">
                      {article.title}
                    </h4>

                    {/* Authors */}
                    <div className="flex flex-wrap items-center gap-2 text-gray-600 mb-3">
                      <FaUser className="text-gray-400" />
                      {article.authors.map((author, i) => (
                        <span key={i}>
                          {author.name}
                          <span className="text-gray-400 text-sm">
                            {" "}
                            ({author.affiliation})
                          </span>
                          {i < article.authors.length - 1 && ", "}
                        </span>
                      ))}
                    </div>

                    {/* Keywords */}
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

                    {/* Abstract Toggle */}
                    <button
                      onClick={() => toggleAbstract(article.id)}
                      className="flex items-center gap-1 text-green-600 hover:text-green-700 font-medium text-sm mb-3"
                    >
                      {expandedAbstract === article.id ? (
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
                    {expandedAbstract === article.id && (
                      <div className="bg-gray-50 p-4 rounded-lg mb-3">
                        <p className="text-gray-700 text-sm leading-relaxed">
                          {article.abstract}
                        </p>
                      </div>
                    )}

                    {/* Meta & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span>Pages: {article.pages}</span>
                        <span>DOI: {article.doi}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="flex items-center gap-1 px-3 py-1.5 text-green-600 hover:bg-green-50 rounded-lg transition text-sm font-medium">
                          <FaEye />
                          Full Text
                        </button>
                        <button className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm font-medium">
                          <FaDownload />
                          PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="text-center py-12">
            <FaFileAlt className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              No articles found matching "{searchTerm}"
            </p>
          </div>
        )}

        {/* Browse Archives Link */}
        <div className="mt-12 text-center">
          <Link
            to="/volumes"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-lg font-medium transition"
          >
            <FaBook />
            Browse All Archives
          </Link>
        </div>
      </div>
    </div>
  );
}
