/**
 * Article Details Page
 * View full article details (public or author view)
 */

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  HiArrowLeft,
  HiDownload,
  HiShare,
  HiBookmark,
  HiDocumentText,
  HiCalendar,
  HiUser,
} from "react-icons/hi";
import { Card, Button, Badge, Spinner, Alert } from "../../components/common";
import { ROUTES, ARTICLE_STATUS } from "../../utils/constants";
import { formatDate, getStatusColor } from "../../utils/helpers";
import { useAuth } from "../../context/AuthContext";

/**
 * ArticleDetailsPage Component
 */
const ArticleDetailsPage = () => {
  const { id } = useParams();
  // const { user } = useAuth(); // Available for author-specific features
  const [article, setArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch article details
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // TODO: Replace with actual API call
        // const response = await getArticleById(id);
        // setArticle(response.data);

        // Mock data
        await new Promise((resolve) => setTimeout(resolve, 500));

        const mockArticle = {
          _id: id,
          title:
            "Machine Learning Applications in Medical Diagnosis: A Systematic Review",
          abstract: `This paper presents a comprehensive review of machine learning techniques 
            applied to medical diagnosis, covering deep learning, ensemble methods, and their 
            clinical applications. We analyze over 200 studies published between 2019-2025 
            and identify key trends, challenges, and opportunities for future research.
            
            Machine learning has revolutionized medical diagnosis by enabling automated 
            analysis of complex medical data, including medical images, genomic data, and 
            electronic health records. This systematic review provides a structured analysis 
            of current applications, performance metrics, and implementation considerations.`,
          keywords: [
            "machine learning",
            "medical diagnosis",
            "deep learning",
            "healthcare AI",
            "clinical decision support",
          ],
          journal: {
            _id: "1",
            name: "Journal of Medical Sciences",
          },
          volume: 7,
          issue: 1,
          pages: "1-25",
          publishedDate: "2026-01-05",
          doi: "10.1234/jms.2026.001",
          authors: [
            {
              name: "Dr. John Smith",
              email: "john.smith@university.edu",
              affiliation: "Department of Computer Science, XYZ University",
              isCorresponding: true,
            },
            {
              name: "Prof. Sarah Johnson",
              email: "sarah.j@med.edu",
              affiliation: "School of Medicine, ABC University",
              isCorresponding: false,
            },
            {
              name: "Dr. Michael Chen",
              email: "m.chen@research.org",
              affiliation: "AI Research Institute",
              isCorresponding: false,
            },
          ],
          status: ARTICLE_STATUS.PUBLISHED,
          articleType: "Review Article",
          submittedAt: "2025-10-15",
          acceptedAt: "2025-12-20",
          views: 1245,
          downloads: 342,
          citations: 12,
        };

        setArticle(mockArticle);
      } catch (err) {
        console.error("Error fetching article:", err);
        setError("Failed to load article details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Alert variant="error">{error || "Article not found"}</Alert>
        <Link to={ROUTES.ARTICLES}>
          <Button variant="outline" className="mt-4">
            <HiArrowLeft className="h-5 w-5 mr-2" />
            Back to Articles
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link
        to={ROUTES.ARTICLES}
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <HiArrowLeft className="h-5 w-5 mr-2" />
        Back to Articles
      </Link>

      {/* Article Header */}
      <Card className="mb-6">
        {/* Journal & Status */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Link
              to={`${ROUTES.JOURNALS}/${article.journal?._id}`}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              {article.journal?.name}
            </Link>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600 text-sm">
              Vol. {article.volume}, Issue {article.issue}
            </span>
          </div>
          <Badge variant={getStatusColor(article.status)}>
            {article.status.replace(/-/g, " ")}
          </Badge>
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
          {article.title}
        </h1>

        {/* Article Type */}
        <Badge variant="default" size="sm" className="mb-4">
          {article.articleType}
        </Badge>

        {/* Authors */}
        <div className="border-t border-gray-100 pt-4">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
            Authors
          </h2>
          <div className="space-y-2">
            {article.authors?.map((author, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="p-1 bg-gray-100 rounded">
                  <HiUser className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {author.name}
                    {author.isCorresponding && (
                      <span className="ml-2 text-xs text-blue-600">
                        (Corresponding Author)
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">{author.affiliation}</p>
                  {author.isCorresponding && (
                    <a
                      href={`mailto:${author.email}`}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      {author.email}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Abstract */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Abstract</h2>
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
          {article.abstract}
        </p>
      </Card>

      {/* Keywords */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Keywords</h2>
        <div className="flex flex-wrap gap-2">
          {article.keywords?.map((keyword, index) => (
            <Badge key={index} variant="default">
              {keyword}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Publication Info */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Publication Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HiDocumentText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">DOI</p>
              <a
                href={`https://doi.org/${article.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-600 hover:text-blue-800"
              >
                {article.doi}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <HiCalendar className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Published</p>
              <p className="font-medium text-gray-900">
                {formatDate(article.publishedDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <HiDocumentText className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pages</p>
              <p className="font-medium text-gray-900">{article.pages}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <HiCalendar className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Submitted</p>
              <p className="font-medium text-gray-900">
                {formatDate(article.submittedAt)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Metrics */}
      {article.status === ARTICLE_STATUS.PUBLISHED && (
        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Metrics</h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-3xl font-bold text-blue-600">
                {article.views}
              </p>
              <p className="text-sm text-gray-500">Views</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-green-600">
                {article.downloads}
              </p>
              <p className="text-sm text-gray-500">Downloads</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-purple-600">
                {article.citations}
              </p>
              <p className="text-sm text-gray-500">Citations</p>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary">
          <HiDownload className="h-5 w-5 mr-2" />
          Download PDF
        </Button>
        <Button variant="outline">
          <HiShare className="h-5 w-5 mr-2" />
          Share
        </Button>
        <Button variant="outline">
          <HiBookmark className="h-5 w-5 mr-2" />
          Save
        </Button>
      </div>

      {/* Citation Box */}
      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">
          Cite This Article
        </h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <code className="text-sm text-gray-700 break-all">
            {article.authors?.map((a) => a.name).join(", ")} (
            {new Date(article.publishedDate).getFullYear()}).
            {article.title}. <em>{article.journal?.name}</em>, {article.volume}(
            {article.issue}),
            {article.pages}. https://doi.org/{article.doi}
          </code>
        </div>
      </Card>
    </div>
  );
};

export default ArticleDetailsPage;
