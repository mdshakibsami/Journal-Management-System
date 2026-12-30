import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaBook,
  FaUser,
  FaCalendar,
  FaDownload,
  FaSpinner,
  FaArrowLeft,
  FaFileAlt,
  FaTag,
  FaQuoteRight,
  FaUniversity,
  FaEnvelope,
  FaIdBadge,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { getFileUrl, getPublishedArticleByIssue } from "../api/article.api";
import { ENV } from "../utils/env";

export default function PublishedArticleDetail() {
  const { volume, number, articleId } = useParams();
  const [article, setArticle] = useState(null);
  const [issueInfo, setIssueInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArticleDetail = async () => {
      try {
        setLoading(true);
        const response = await getPublishedArticleByIssue(
          volume,
          number,
          articleId,
        );
        const data = response.data.data;

        if (data) {
          setArticle(data.article);
          setIssueInfo(data.issue);
        }
      } catch (err) {
        console.error("Failed to fetch article details:", err);
        setError("Failed to load article details. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticleDetail();
  }, [volume, number, articleId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <FaSpinner className="text-4xl text-navy animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="bg-burgundy-soft border border-burgundy-line rounded-lg p-5 sm:p-6 text-center max-w-md">
          <p className="text-burgundy mb-4">{error}</p>
          <Link
            to={`/archives/${volume}/${number}`}
            className="inline-flex items-center gap-2 text-navy hover:text-navy"
          >
            <FaArrowLeft />
            Back to Issue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Hero Section */}
      <div className="bg-navy text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <Link
            to={`/archives/${volume}/${number}`}
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition"
          >
            <FaArrowLeft />
            Back to Volume {volume}, Issue {number}
          </Link>
          <div className="flex items-center gap-2 text-white/80 text-sm mb-4">
            <FaBook />
            <span>
              Volume {volume}, Issue {number}
              {issueInfo?.year && ` (${issueInfo.year})`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold font-serif leading-tight">
            {article?.title}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Authors Section */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-navy mb-4 flex items-center gap-2">
                <FaUser className="text-navy" />
                Authors
              </h2>
              <div className="space-y-4">
                {article?.authors?.map((author, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 bg-paper rounded-lg"
                  >
                    <div className="w-12 h-12 bg-navy-soft rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-navy font-semibold text-lg">
                        {author.userId?.name?.charAt(0) ||
                          author.name?.charAt(0) ||
                          "A"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-navy break-words">
                        {author.userId?.name || author.name}
                        {author.isCorresponding && (
                          <span className="ml-2 inline-block text-xs bg-navy-soft text-navy px-2 py-0.5 rounded-full">
                            Corresponding Author
                          </span>
                        )}
                      </h4>
                      {(author.userId?.affiliation || author.affiliation) && (
                        <p className="text-sm text-muted flex items-start gap-1 mt-1 min-w-0">
                          <FaUniversity className="text-muted/70 flex-shrink-0 mt-0.5" />
                          <span className="break-words min-w-0">
                            {author.userId?.affiliation || author.affiliation}
                          </span>
                        </p>
                      )}
                      {(author.userId?.email || author.email) && (
                        <p className="text-sm text-muted flex items-start gap-1 mt-1 min-w-0">
                          <FaEnvelope className="text-muted/70 flex-shrink-0 mt-0.5" />
                          <span className="break-all min-w-0">
                            {author.userId?.email || author.email}
                          </span>
                        </p>
                      )}
                      {(author.userId?.ORCID || author.ORCID) && (
                        <p className="text-sm text-muted flex items-start gap-1 mt-1 min-w-0">
                          <FaIdBadge className="text-muted/70 flex-shrink-0 mt-0.5" />
                          <span className="break-words min-w-0">
                            ORCID: {author.userId?.ORCID || author.ORCID}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Abstract Section */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-navy mb-4 flex items-center gap-2">
                <FaQuoteRight className="text-navy" />
                Abstract
              </h2>
              <p className="text-ink leading-relaxed whitespace-pre-line">
                {article?.abstract}
              </p>
            </div>

            {/* Keywords Section */}
            {article?.keywords?.length > 0 && (
              <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
                <h2 className="text-lg font-semibold text-navy mb-4 flex items-center gap-2">
                  <FaTag className="text-navy" />
                  Keywords
                </h2>
                <div className="flex flex-wrap gap-2">
                  {article.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-navy-soft text-navy rounded-full text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Download Card */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-navy mb-4 flex items-center gap-2">
                <FaFileAlt className="text-navy" />
                Download
              </h3>
              {article?.manuscriptFile ? (
                <a
                  href={getFileUrl(article.manuscriptFile)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-navy hover:bg-navy-hover text-white rounded-md font-medium transition"
                >
                  <FaDownload />
                  Download PDF
                </a>
              ) : (
                <p className="text-muted text-center py-4">
                  PDF not available
                </p>
              )}
            </div>

            {/* Article Info Card */}
            <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
              <h3 className="text-lg font-semibold text-navy mb-4">
                Article Information
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <FaBook className="text-navy mt-1" />
                  <div>
                    <p className="text-muted">Published in</p>
                    <p className="font-medium text-navy">
                      Volume {issueInfo?.volume || volume}, Issue{" "}
                      {issueInfo?.number || number}
                    </p>
                  </div>
                </div>
                {issueInfo?.year && (
                  <div className="flex items-start gap-3">
                    <FaCalendar className="text-navy mt-1" />
                    <div>
                      <p className="text-muted">Year</p>
                      <p className="font-medium text-navy">
                        {issueInfo.year}
                      </p>
                    </div>
                  </div>
                )}
                {article?.publishedDate && (
                  <div className="flex items-start gap-3">
                    <FaCalendar className="text-navy mt-1" />
                    <div>
                      <p className="text-muted">Published Date</p>
                      <p className="font-medium text-navy">
                        {new Date(article.publishedDate).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <FaIdBadge className="text-navy mt-1" />
                  <div>
                    <p className="text-muted">DOI</p>
                    {article?.doi ? (
                      <a
                        href={`https://doi.org/${article.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-navy hover:text-navy flex items-center gap-1 transition"
                      >
                        {article.doi}
                        <FaExternalLinkAlt className="text-xs" />
                      </a>
                    ) : (
                      <p className="font-medium text-muted">No DOI</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Issue Description */}
            {issueInfo?.description && (
              <div className="border border-hairline bg-white rounded-lg shadow-none p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-navy mb-4">
                  About This Issue
                </h3>
                <p className="text-ink text-sm">{issueInfo.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
